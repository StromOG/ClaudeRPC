#!/usr/bin/env node
// ClaudeRPC: In-session MCP server + embedded Discord Rich Presence engine.
//
// Zero standalone app. Zero Electron exe. Zero login autostart.
// Claude Code launches this stdio process via .mcp.json when a session starts,
// and closes stdin when Claude Code exits — tearing down Discord IPC, releasing
// multi-session leadership, and stopping any embedded dashboard immediately.

import '../engine/safe-stdio.js';
import { existsSync, mkdirSync, watch, readdirSync, statSync, readFileSync, appendFileSync, renameSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { Client, isBridgeUser, candidatePaths } from '../engine/discord-ipc.js';
import { readState, listSessionStates, sweepStaleStateTmp, sweepStaleSessionStates } from '../engine/state.js';
import { makeRotationCursor, selectFrame, shouldShowGithubButton, pickActiveSession, throttleDecision, reconnectPlan, RECONNECT_BASE_MS, sanitizeActivity, safeActivity } from '../engine/presence.js';
import { buildVars, fillTemplate, framePasses, applyIdle, applyShipped, applyError, applyTrigger, humanProject } from '../engine/format.js';
import { readAggregate, findLiveSessions, readSessionTokens, readSessionModel, dayKey, scan } from '../engine/scanner.js';
import { scanInChild } from '../engine/scan-worker.js';
import { detectGithubUrl } from '../engine/git.js';
import { applyPrivacy } from '../engine/privacy.js';
import { pauseUntil, setPause, clearPause } from '../engine/pause.js';
import { loadConfig, mergeConfig } from '../engine/config.js';
import { DEFAULT_CONFIG } from '../engine/default-config.js';
import { writeFileAtomic } from '../engine/atomic-rename.js';
import { desktopNotify, postWebhook, shouldWebhook, shouldNotify, sanitizeLabel } from '../engine/notify.js';
import { CONFIG_PATH, STATE_PATH, STATE_DIR, LOG_PATH, AGGREGATE_PATH, PAUSE_PATH } from '../engine/paths.js';
import { readUsageCache, pollUsage } from '../engine/usage.js';
import { pollDecision, pollIntervalMs } from '../engine/watch-poll.js';
import { buildRecap, renderRecapMarkdown } from '../engine/recap.js';
import { fmtNum } from '../engine/fmt.js';
import { THEMES, resolveThemeByStatus } from '../engine/themes.js';
import { TEXT_ANIMATIONS, GIF_CATALOG, GIF_PACKS, statusAssetKeyFor, resolveAssetUrl } from '../engine/animations.js';
import { LeaderElector, readLeader, LEADER_PATH } from '../engine/leader.js';
import { runAutoUpdateCheck, readUpdateState } from '../engine/auto-update.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PLUGIN_ROOT = resolve(__dirname, '..');
const PLUGIN_VERSION = (() => {
  try { return JSON.parse(readFileSync(join(PLUGIN_ROOT, '.claude-plugin', 'plugin.json'), 'utf8')).version || '3.0.0'; }
  catch { return '3.0.0'; }
})();

const ASSETS_DIR = join(PLUGIN_ROOT, 'assets', 'animations');
const LOG_ROTATE_BYTES = 5 * 1024 * 1024;
const CLEAR_HASH = 'cleared';
const REJECT_TTL_MS = 10 * 60_000;
const KEEPALIVE_DESKTOP_SEC = 60;
const KEEPALIVE_BRIDGE_SEC = 20;

if (!existsSync(STATE_DIR)) mkdirSync(STATE_DIR, { recursive: true });

function log(...args) {
  const line = `[${new Date().toISOString()}] [native] ${args.map((a) => typeof a === 'string' ? a : JSON.stringify(a)).join(' ')}\n`;
  try {
    if (existsSync(LOG_PATH) && statSync(LOG_PATH).size > LOG_ROTATE_BYTES) renameSync(LOG_PATH, LOG_PATH + '.1');
    appendFileSync(LOG_PATH, line);
  } catch { /* best-effort */ }
  try { process.stderr.write(line); } catch { /* closed */ }
}

function fmtH(ms) {
  const h = (ms || 0) / 3_600_000;
  return h < 1 ? `${Math.round(h * 60)}m` : `${h.toFixed(1)}h`;
}

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function readRawConfig() {
  try {
    const raw = JSON.parse(readFileSync(CONFIG_PATH, 'utf8'));
    return isPlainObject(raw) ? raw : {};
  } catch {
    return {};
  }
}

function saveConfigPatch(patch) {
  const raw = readRawConfig();
  const next = mergeConfig(raw, patch);
  writeFileAtomic(CONFIG_PATH, JSON.stringify(next, null, 2) + '\n');
  config = loadConfig({ onError: (m) => log(m) });
  resetTransmit();
  pushPresence();
  return config;
}

// ── Runtime State ───────────────────────────────────────────────────────────
const PROCESS_STARTED_AT = Date.now();
const elector = new LeaderElector({ pid: process.pid, path: LEADER_PATH });
let config = loadConfig({ onError: (m) => log(m) });
let aggregate = readAggregate() || null;
let liveSessions = [];
let client = null;
let connected = false;
let connecting = false;
let bridgeClient = false;
let discordUser = null;
let lastRenderedActivity = null;
let lastResolvedState = null;
let lastError = null;
let animTick = 0;

let lastSentHash = '';
let lastSentAt = 0;
let pendingSend = null;
let flushTimer = null;
let sendInFlight = false;
let recentSends = [];
const silentPaths = new Set();
const rejectedFrames = new Map();
let lastNotifiedStatus = null;
let reconnectTimer = null;
let reconnectDelayMs = RECONNECT_BASE_MS;
let displayedSessionId = null;
const sessionPathMemo = new Map();
const rotationCursor = makeRotationCursor();
let effectiveSessionStart = null;
let scanRunning = false;
let dashboardHandle = null;
let shuttingDown = false;
const watchers = [];
const timers = [];

function trackTimer(t) {
  timers.push(t);
  if (typeof t?.unref === 'function') t.unref();
  return t;
}

function wasRejected(hash) {
  const t = rejectedFrames.get(hash);
  if (t == null) return false;
  if (Date.now() - t < REJECT_TTL_MS) return true;
  rejectedFrames.delete(hash);
  return false;
}

function activityGapMs() { return Math.max(2000, config.minActivityGapMs || 4000); }
function activityWindowMs() { return Math.max(5000, config.activityWindowMs || 20000); }
function maxActivityWrites() { return Math.max(2, config.maxActivityWrites || 4); }
function presenceKeepaliveMs() {
  const v = config.presenceKeepaliveSec;
  if (v === 0 || v === false) return 0;
  const sec = typeof v === 'number' && v > 0
    ? Math.max(15, v)
    : (bridgeClient ? KEEPALIVE_BRIDGE_SEC : KEEPALIVE_DESKTOP_SEC);
  return sec * 1000;
}

function resetTransmit() {
  lastSentHash = '';
  pendingSend = null;
  if (flushTimer) { clearTimeout(flushTimer); flushTimer = null; }
}

function resolvePresence() {
  let state;
  const sessions = listSessionStates();
  if (sessions.length) {
    const idleMs = Math.max(30_000, (config.idleThresholdSec || 60) * 1000);
    const picked = pickActiveSession(sessions, displayedSessionId, Date.now(), idleMs);
    displayedSessionId = picked.sessionId;
    state = picked.state || readState();
    state._liveCount = picked.liveCount;
  } else {
    state = readState();
  }
  state.liveSessions = liveSessions;
  // Because this plugin lives INSIDE Claude Code, we know affirmatively a
  // Claude Code process is alive for the entire lifetime of this MCP server!
  if (state.claudeProcessAlive === undefined) state.claudeProcessAlive = true;
  state = applyIdle(state, config);
  state = applyShipped(state, config);
  state = applyError(state, config);
  state = applyTrigger(state, config);

  if (state.status !== 'stale') {
    const live = state.liveSessions || [];
    let tpath = null;
    if (state.sessionId && !state.borrowed) {
      const bySid = live.find((s) => basename(s.path || '', '.jsonl') === state.sessionId);
      if (bySid) {
        tpath = bySid.path;
        if (!sessionPathMemo.has(state.sessionId) && sessionPathMemo.size >= 64) {
          sessionPathMemo.delete(sessionPathMemo.keys().next().value);
        }
        sessionPathMemo.set(state.sessionId, tpath);
      } else {
        tpath = sessionPathMemo.get(state.sessionId) || null;
      }
    }
    if (!tpath && state.cwd) {
      const cwdLower = state.cwd.toLowerCase();
      tpath = live.find((s) => (s.cwd || '').toLowerCase() === cwdLower)?.path || null;
    }
    if (tpath) {
      const t = readSessionTokens(tpath);
      if (t) state.tokens = t;
      const liveModel = readSessionModel(tpath);
      if (liveModel) state.model = liveModel;
    }
  }

  state = applyPrivacy(state, config);
  if (state.status === 'idle' && state.sessionStart && Date.now() - state.sessionStart > 24 * 3_600_000) {
    state.sessionStart = PROCESS_STARTED_AT;
  }
  state._animTick = animTick;
  // This process ONLY runs while Claude (Code or Desktop) is open. When the
  // last session ended or went quiet (>staleSessionMin), keep displaying a
  // clean idle card while Claude remains open — closing Claude runs shutdown()
  // and clears Discord presence immediately. Opt out via CLAUDE_RPC_SHOW_IDLE=0.
  if (state.status === 'stale' && process.env.CLAUDE_RPC_SHOW_IDLE !== '0' && state._privacy?.visibility !== 'hidden') {
    const newestLive = (liveSessions || [])
      .filter((s) => s && s.cwd)
      .sort((a, b) => (b.mtime || 0) - (a.mtime || 0))[0];
    const recent = listSessionStates()
      .filter((s) => s && (s.cwd || s.model))
      .sort((a, b) => (b.lastActivity || 0) - (a.lastActivity || 0))[0];
    state = {
      ...state,
      status: 'idle',
      claudeClosed: false,
      cwd: newestLive?.cwd || state.cwd || recent?.cwd || 'Claude Code',
      model: (state.model && state.model !== 'claude') ? state.model : (recent?.model || 'claude'),
      sessionStart: (state.sessionStart && Date.now() - state.sessionStart < 24 * 3_600_000) ? state.sessionStart : PROCESS_STARTED_AT,
      _idleFallback: true,
    };
    if (newestLive?.path) {
      const t = readSessionTokens(newestLive.path);
      if (t) state.tokens = t;
      const liveModel = readSessionModel(newestLive.path);
      if (liveModel) state.model = liveModel;
    }
  }
  return state;
}

function activeCustomStatus() {
  const cs = config.customStatus;
  if (!cs || !cs.details) return null;
  if (cs.expiresAt && Date.now() > cs.expiresAt) return null;
  return cs;
}

function buildActivity(state) {
  state.usage = readUsageCache();
  const vars = buildVars(state, config, aggregate);
  const p = config.presence || {};
  const themeDef = THEMES[config.theme || 'default'] || THEMES.default;

  // Stealth theme forces hiding project/repo details cleanly
  const stealth = themeDef.forcePrivacy === 'hidden-details';

  const cs = activeCustomStatus();
  let rawFrames;
  let statusLIT = null;
  if (cs) {
    rawFrames = [{ details: cs.details, state: cs.state || '', largeImageText: cs.largeImageText || null }];
    statusLIT = cs.largeImageText || null;
  } else if (state.status === 'trigger' && state._triggerFrame) {
    rawFrames = [state._triggerFrame];
    statusLIT = state._triggerFrame.largeImageText || null;
  } else {
    const byStatus = resolveThemeByStatus(config);
    const sb = byStatus?.[state.status] || byStatus?.working;
    if (sb) {
      const base = { details: sb.details, state: sb.state, largeImageText: sb.largeImageText, largeImageKey: sb.largeImageKey || null };
      rawFrames = Array.isArray(sb.rotation) && sb.rotation.length ? [base, ...sb.rotation] : [base];
      statusLIT = sb.largeImageText || null;
    } else {
      rawFrames = [{ details: p.details || 'Working in {project}', state: p.state || '{modelPretty}' }];
    }
  }

  const intervalMs = Math.max(8000, config.rotationIntervalMs || 22000);
  const frame = selectFrame(rawFrames, vars, state.status, rotationCursor, intervalMs, framePasses, Date.now());

  const activity = {};
  activity.name = config.appName || 'Claude Code';
  if (frame.details) activity.details = fillTemplate(frame.details, vars).slice(0, 128);
  if (frame.state) activity.state = fillTemplate(frame.state, vars).slice(0, 128);

  const useFrameGif = !cs && config.gifShowcase !== false && frame.largeImageKey;
  const largeKey = cs?.largeImageKey
    ? statusAssetKeyFor({ ...config, statusAssets: { [state.status]: cs.largeImageKey } }, state.status, state.subStatus, state.model)
    : useFrameGif
      ? resolveAssetUrl(frame.largeImageKey, config, state.status)
      : statusAssetKeyFor(config, state.status, state.subStatus, state.model);
  if (largeKey) activity.largeImageKey = fillTemplate(largeKey, vars);

  const largeTextTpl = frame.largeImageText || statusLIT || p.largeImageText;
  if (largeTextTpl) activity.largeImageText = fillTemplate(largeTextTpl, vars).slice(0, 128);

  const rawSmallKey = p.smallImageKey ? fillTemplate(p.smallImageKey, vars) : '';
  const smallIsUrl = /^(https?:\/\/|mp:)/i.test(rawSmallKey);
  if (rawSmallKey && rawSmallKey !== 'stale' && (smallIsUrl || config.useSmallImageAssets === true)) {
    activity.smallImageKey = rawSmallKey;
    activity.smallImageText = fillTemplate(p.smallImageText || '{statusVerbose}', vars).slice(0, 128);
  }

  if (state.status === 'stale') {
    effectiveSessionStart = null;
  } else if (state.sessionStart && !state.borrowed) {
    effectiveSessionStart = state.sessionStart;
  } else if (!effectiveSessionStart) {
    effectiveSessionStart = state.sessionStart || state.lastActivity || Date.now();
  }
  if (config.showElapsed !== false && effectiveSessionStart && state.status !== 'stale') {
    activity.startTimestamp = effectiveSessionStart;
  }
  if (typeof config.activityType === 'number') activity.type = config.activityType;

  const buttons = Array.isArray(p.buttons) ? p.buttons.slice() : [];
  if (!stealth && shouldShowGithubButton(p, state)) {
    const gh = detectGithubUrl(state.cwd);
    if (gh && !buttons.some((b) => /github\.com/i.test(b.url || ''))) {
      buttons.unshift({ label: 'View on GitHub →', url: gh });
    }
  }
  if (buttons.length) {
    activity.buttons = buttons.slice(0, 2).map((b) => ({
      label: fillTemplate(b.label, vars).slice(0, 32),
      url: fillTemplate(b.url, vars),
    }));
  }

  const liveCount = state._liveCount != null ? state._liveCount : (state.liveSessions || []).length;
  if (config.showPartySize !== false && liveCount > 1) {
    activity.partyId = 'ClaudeRPC';
    activity.partySize = liveCount;
    activity.partyMax = liveCount;
  }
  return sanitizeActivity(activity);
}

function fireStatusSideEffects(resolved, suppressed = false) {
  const status = resolved.status;
  if (status === lastNotifiedStatus) return;
  const prev = lastNotifiedStatus;
  lastNotifiedStatus = status;
  if (suppressed) return;
  try {
    const project = sanitizeLabel(humanProject(resolved.cwd)) || 'Claude Code';
    if (shouldNotify(config.notify, prev, status)) {
      desktopNotify('Claude Code needs you', `Waiting on you in ${project}`);
    }
    if (shouldWebhook(config.webhook, prev, status)) {
      postWebhook(config.webhook.url, {
        status,
        project,
        model: resolved.model || null,
        justShipped: resolved.justShippedKind || null,
        ts: Date.now(),
      });
    }
  } catch (e) {
    log('side-effect error:', e.message);
  }
}

function isConnectionError(e) {
  const code = (e && e.code) || '';
  if (['EPIPE', 'ECONNRESET', 'ENOENT', 'ECONNREFUSED', 'ETIMEDOUT', 'ERR_STREAM_WRITE_AFTER_END'].includes(code)) return true;
  const m = String((e && e.message) || '').toLowerCase();
  return /closed|reset|broken pipe|not connected|disconnect|write after end|socket|econnreset|epipe|connection/.test(m);
}

function transmit(kind, activity, logMsg) {
  let hash = kind === 'clear' ? CLEAR_HASH : JSON.stringify(activity);
  if (kind !== 'clear' && wasRejected(hash)) {
    activity = safeActivity(activity);
    hash = JSON.stringify(activity);
    if (wasRejected(hash)) { pendingSend = null; return; }
    logMsg = `${logMsg} · fallback card`;
  }
  const keepaliveMs = kind === 'clear' ? 0 : presenceKeepaliveMs();
  const reassert = hash === lastSentHash;
  const d = throttleDecision({
    hash, lastSentHash, lastSentAt,
    now: Date.now(), gapMs: activityGapMs(), flushPending: !!flushTimer,
    recentSends, windowMs: activityWindowMs(), maxPerWindow: maxActivityWrites(),
    keepaliveMs,
  });
  if (d.action === 'skip') { pendingSend = null; return; }
  if (d.action === 'send' && !sendInFlight) { doSend({ kind, activity, hash, logMsg }); return; }
  pendingSend = { kind, activity, hash, logMsg, keepalive: reassert };
  if (d.action === 'defer' && !flushTimer) {
    flushTimer = setTimeout(flushPendingSend, d.waitMs);
    if (flushTimer.unref) flushTimer.unref();
  }
}

function flushPendingSend() {
  flushTimer = null;
  if (sendInFlight) return;
  const p = pendingSend;
  pendingSend = null;
  if (!p || !connected || !client?.user) return;
  if (p.hash === lastSentHash && !p.keepalive) return;
  if (p.kind !== 'clear' && wasRejected(p.hash)) return;
  doSend(p);
}

async function doSend({ kind, activity, hash, logMsg }) {
  lastSentAt = Date.now();
  recentSends.push(lastSentAt);
  const cutoff = lastSentAt - activityWindowMs();
  if (recentSends[0] <= cutoff) recentSends = recentSends.filter((t) => t > cutoff);
  const sender = client;
  sendInFlight = true;
  try {
    if (kind === 'clear') await client.user.clearActivity();
    else await client.user.setActivity(activity);
    lastSentHash = hash;
    reconnectDelayMs = RECONNECT_BASE_MS;
    silentPaths.delete(sender.path);
    lastError = null;
    log(logMsg);
  } catch (e) {
    if (e?.torndown || client !== sender) return;
    lastError = e?.message || String(e);
    log(`setActivity failed (${e?.code ?? 'err'}): ${lastError}`);
    const refused = kind !== 'clear' && typeof e?.code === 'number';
    if (refused) {
      rejectedFrames.set(hash, Date.now());
      if (rejectedFrames.size > 32) rejectedFrames.delete(rejectedFrames.keys().next().value);
    }
    if (isConnectionError(e)) {
      if (e.code === 'ETIMEDOUT' && sender?.path) silentPaths.add(sender.path);
      connected = false;
      resetTransmit();
      try { client?.destroy(); } catch { /* gone */ }
      scheduleReconnect('setActivity failed');
    }
  } finally {
    sendInFlight = false;
    const p = pendingSend;
    if (p && !flushTimer && connected && client?.user) {
      pendingSend = null;
      transmit(p.kind, p.activity, p.logMsg);
    }
  }
}

function pushPresence() {
  if (shuttingDown) return;
  try {
    const resolved = resolvePresence();
    lastResolvedState = resolved;
    const hideWhenStale = config.hideWhenStale !== false;
    const privacyHidden = resolved._privacy?.visibility === 'hidden';
    const paused = pauseUntil();
    const suppressed = privacyHidden || !!paused || (resolved.status === 'stale' && hideWhenStale);

    lastRenderedActivity = suppressed ? null : buildActivity(resolved);

    if (!elector.isLeader || !connected || !client?.user) return;
    fireStatusSideEffects(resolved, suppressed);

    if (suppressed) {
      effectiveSessionStart = null;
      transmit('clear', null, 'Presence cleared');
      return;
    }
    transmit('set', lastRenderedActivity, `Presence updated: ${lastRenderedActivity?.details || '-'} | ${lastRenderedActivity?.state || '-'}`);
  } catch (e) {
    log('pushPresence error:', e.message);
  }
}

async function connect() {
  if (shuttingDown || !elector.isLeader) return;
  if (reconnectTimer) { clearTimeout(reconnectTimer); reconnectTimer = null; }
  connecting = true;
  if (client) {
    client.removeAllListeners();
    try { client.destroy(); } catch { /* gone */ }
  }
  const self = new Client({ clientId: config.clientId, transport: { type: 'ipc' }, avoid: silentPaths });
  client = self;

  self.on('ready', () => {
    if (client !== self || shuttingDown) return;
    connected = true;
    discordUser = client.user?.username || 'connected';
    bridgeClient = isBridgeUser(client.user);
    lastError = null;
    log(`Discord IPC connected as ${discordUser}${bridgeClient ? ' (bridge)' : ''}`);
    resetTransmit();
    pushPresence();
  });
  self.on('disconnected', () => {
    if (client !== self) return;
    connected = false;
    discordUser = null;
    log('Discord IPC disconnected — scheduling reconnect');
    scheduleReconnect('Discord disconnected');
  });
  try {
    await self.login();
  } catch (e) {
    if (client === self && !shuttingDown) {
      lastError = e?.message || String(e);
      scheduleReconnect(`Discord login failed: ${e.message}`, { absent: e.code === 'ECONNREFUSED' });
    }
  } finally {
    if (client === self) connecting = false;
  }
}

function disconnectIpc() {
  if (reconnectTimer) { clearTimeout(reconnectTimer); reconnectTimer = null; }
  connected = false;
  discordUser = null;
  connecting = false;
  if (client) {
    client.removeAllListeners();
    try { client.destroy(); } catch { /* gone */ }
    client = null;
  }
  resetTransmit();
}

function scheduleReconnect(reason = 'reconnect', { absent = false } = {}) {
  connected = false;
  if (shuttingDown || !elector.isLeader || reconnectTimer) return;
  const { waitMs, nextDelayMs } = reconnectPlan({ delayMs: reconnectDelayMs, absent });
  log(`${reason} — retry in ${Math.round(waitMs / 1000)}s`);
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    connect();
  }, waitMs);
  if (reconnectTimer.unref) reconnectTimer.unref();
  reconnectDelayMs = nextDelayMs;
}

function leaderTick() {
  if (shuttingDown) return;
  const wasLeader = elector.isLeader;
  const isNow = elector.heartbeat();
  if (!wasLeader && isNow) {
    log(`Promoted to Discord IPC leader (pid ${process.pid})`);
    connect();
  } else if (wasLeader && !isNow) {
    log('Yielded leadership to another session');
    disconnectIpc();
  }
}

function watchFiles() {
  const targets = [
    { path: STATE_PATH, matches: (f) => /^state(-.+)?\.json$/.test(f), scanDir: STATE_DIR, onChange: pushPresence },
    { path: PAUSE_PATH, onChange: pushPresence },
    {
      path: CONFIG_PATH,
      onChange: () => {
        config = loadConfig({ onError: (m) => log(m) });
        resetTransmit();
        pushPresence();
      },
    },
    {
      path: AGGREGATE_PATH,
      onChange: () => {
        aggregate = readAggregate() || aggregate;
        resetTransmit();
        pushPresence();
      },
    },
  ];

  const lastMtime = new Map();
  const statTarget = (t) => {
    if (t.scanDir) {
      let max;
      try {
        for (const name of readdirSync(t.scanDir)) {
          if (!t.matches(name)) continue;
          try {
            const m = statSync(join(t.scanDir, name)).mtimeMs;
            if (max === undefined || m > max) max = m;
          } catch { /* vanished */ }
        }
      } catch { /* missing */ }
      return max;
    }
    try { return existsSync(t.path) ? statSync(t.path).mtimeMs : undefined; }
    catch { return undefined; }
  };
  const recordMtime = (t) => { const m = statTarget(t); if (m !== undefined) lastMtime.set(t.path, m); };
  targets.forEach(recordMtime);

  const groups = new Map();
  for (const t of targets) {
    const dir = dirname(t.path);
    if (!groups.has(dir)) groups.set(dir, []);
    groups.get(dir).push(t);
  }
  for (const [dir, group] of groups) {
    if (!existsSync(dir)) continue;
    let timer = null;
    try {
      const w = watch(dir, (_event, filename) => {
        const hits = filename
          ? group.filter((t) => (t.matches ? t.matches(String(filename)) : basename(t.path) === filename))
          : group;
        if (!hits.length) return;
        clearTimeout(timer);
        timer = setTimeout(() => {
          hits.forEach((t) => { recordMtime(t); t.onChange(); });
        }, 200);
        if (timer.unref) timer.unref();
      });
      watchers.push(w);
    } catch { /* poll fallback covers it */ }
  }

  trackTimer(setInterval(() => {
    for (const t of targets) {
      const cur = statTarget(t);
      const decision = pollDecision(lastMtime.get(t.path), cur);
      if (decision === 'seed') lastMtime.set(t.path, cur);
      else if (decision === 'fire') { recordMtime(t); t.onChange(); }
    }
  }, pollIntervalMs()));
}

async function runBackgroundScan({ force = false } = {}) {
  if (scanRunning || shuttingDown) return null;
  scanRunning = true;
  try {
    let res;
    try {
      res = await scanInChild({ force });
      const fresh = readAggregate();
      if (!fresh) throw new Error('no aggregate produced');
      res.aggregate = fresh;
    } catch {
      res = scan({ force });
    }
    aggregate = res.aggregate;
    resetTransmit();
    pushPresence();
    return res;
  } catch (e) {
    log('scan failed:', e.message);
    return null;
  } finally {
    scanRunning = false;
  }
}

function refreshLiveSessions() {
  try {
    const thresholdMs = (config.liveSessionThresholdSec || 90) * 1000;
    const next = findLiveSessions({ thresholdMs });
    if (next.length !== liveSessions.length) {
      liveSessions = next;
      resetTransmit();
      pushPresence();
    } else {
      liveSessions = next;
    }
  } catch { /* ignore */ }
}

async function runUsagePoll() {
  if (config.usage?.enabled === false || shuttingDown) return;
  try {
    await pollUsage(config);
  } catch { /* best-effort */ }
}

// ── Embedded MCP Tools (16 native tools) ────────────────────────────────────
function requireAggregate(agg) {
  return agg ?? readAggregate();
}

const TOOLS = {
  rpc_status: {
    description: 'Show live Discord Rich Presence status: IPC connection, leader election, active sessions, current theme/animation, pause state, and exact card payload.',
    handler() {
      const leader = readLeader();
      const paused = pauseUntil();
      const state = lastResolvedState || resolvePresence();
      const card = lastRenderedActivity || buildActivity(state);
      return JSON.stringify({
        version: PLUGIN_VERSION,
        mode: 'native-in-session-plugin (no standalone daemon)',
        isLeader: elector.isLeader,
        leaderPid: leader?.pid ?? null,
        connected,
        discordUser,
        bridgeClient,
        pausedUntil: paused ? new Date(paused).toISOString() : null,
        theme: config.theme || 'default',
        animationStyle: config.animationStyle || 'sparkle',
        animTick,
        assetsBaseUrl: config.assetsBaseUrl || null,
        largeImageKey: card?.largeImageKey || null,
        autoUpdate: {
          enabled: process.env.CLAUDE_RPC_NO_AUTOUPDATE !== '1' && config.autoUpdate !== false && config.update?.auto !== false,
          ...readUpdateState(),
        },
        liveSessionCount: state._liveCount ?? liveSessions.length,
        status: state.status,
        subStatus: state.subStatus || null,
        idleFallback: !!state._idleFallback,
        card,
        lastError,
        configPath: CONFIG_PATH,
        dashboardUrl: dashboardHandle?.url || null,
      }, null, 2);
    },
  },
  rpc_preview: {
    description: 'Preview the Discord Rich Presence card for any status, theme, or animation style without changing saved config.',
    inputSchema: {
      type: 'object',
      properties: {
        status: { type: 'string', description: 'working | thinking | compacting | shipped | error | notification | idle' },
        theme: { type: 'string', description: 'default | cyber | cozy | minimal | nerd | stealth | flex' },
        animationStyle: { type: 'string', description: 'sparkle | braille | pulse | wave | blocks | orbit | terminal | dots | arrow | none' },
      },
      additionalProperties: false,
    },
    handler(args = {}) {
      const prevCfg = config;
      const tmpCfg = mergeConfig(config, {
        ...(args.theme ? { theme: args.theme, themeOverride: true } : {}),
        ...(args.animationStyle ? { animationStyle: args.animationStyle } : {}),
      });
      const st = { ...resolvePresence(), ...(args.status ? { status: args.status } : {}) };
      config = tmpCfg;
      try {
        const card = buildActivity(st);
        return JSON.stringify({ theme: tmpCfg.theme, animationStyle: tmpCfg.animationStyle, status: st.status, card }, null, 2);
      } finally {
        config = prevCfg;
      }
    },
  },
  rpc_set_theme: {
    description: 'Switch the Discord Rich Presence theme immediately and persist to config.',
    inputSchema: {
      type: 'object',
      properties: {
        theme: { type: 'string', enum: Object.keys(THEMES) },
        keepCustomTemplates: { type: 'boolean', description: 'If true, only sets theme defaults for statuses without custom byStatus overrides.' },
      },
      required: ['theme'],
      additionalProperties: false,
    },
    handler(args) {
      if (!THEMES[args.theme]) throw new Error(`Unknown theme: ${args.theme}`);
      const t = THEMES[args.theme];
      const next = saveConfigPatch({
        theme: args.theme,
        themeOverride: !args.keepCustomTemplates,
        animationStyle: t.animationStyle,
      });
      return `Switched theme to "${t.label}" (${args.theme}) with animation "${next.animationStyle}".`;
    },
  },
  rpc_set_animation: {
    description: 'Customize Discord in-card text animation style and/or switch the Clawd GIF pack (hosted, clawd-extended, clawd-cozy, clawd-hacker).',
    inputSchema: {
      type: 'object',
      properties: {
        animationStyle: { type: 'string', enum: Object.keys(TEXT_ANIMATIONS) },
        gifPack: { type: 'string', enum: Object.keys(GIF_PACKS) },
        assetsBaseUrl: { type: 'string', description: 'HTTPS base URL hosting assets/animations/*.gif (e.g. GitHub Raw or Pages URL)' },
      },
      additionalProperties: false,
    },
    handler(args = {}) {
      const patch = {};
      if (args.animationStyle) {
        if (!TEXT_ANIMATIONS[args.animationStyle]) throw new Error(`Unknown animationStyle: ${args.animationStyle}`);
        patch.animationStyle = args.animationStyle;
      }
      if (args.assetsBaseUrl !== undefined) patch.assetsBaseUrl = String(args.assetsBaseUrl).trim();
      if (args.gifPack) {
        const pack = GIF_PACKS[args.gifPack];
        if (!pack) throw new Error(`Unknown gifPack: ${args.gifPack}`);
        patch.statusAssets = pack.statusAssets;
        patch.modelAssets = pack.modelAssets;
      }
      const next = saveConfigPatch(patch);
      return JSON.stringify({
        ok: true,
        animationStyle: next.animationStyle,
        assetsBaseUrl: next.assetsBaseUrl || '(using hosted claude-rpc.com defaults for filenames)',
        statusAssets: next.statusAssets,
        modelAssets: next.modelAssets,
      }, null, 2);
    },
  },
  rpc_list_animations: {
    description: 'List all available in-card text animations, themes, GIF packs, and all 16 bundled Clawd pixel-art GIF animations.',
    handler() {
      return JSON.stringify({
        textAnimations: Object.entries(TEXT_ANIMATIONS).map(([id, v]) => ({ id, label: v.label, sample: v.frames.slice(0, 6).join(' ') })),
        themes: Object.entries(THEMES).map(([id, v]) => ({ id, label: v.label, defaultAnimation: v.animationStyle, description: v.description })),
        gifPacks: Object.entries(GIF_PACKS).map(([id, v]) => ({ id, label: v.label, description: v.description })),
        bundledGifsDir: ASSETS_DIR,
        bundledGifs: GIF_CATALOG,
        hostingNote: 'Discord Rich Presence requires HTTPS URLs or Discord app asset keys for images. Default pack uses live claude-rpc.com URLs. Host assets/animations/ on GitHub Raw/Pages/R2 and set assetsBaseUrl (or upload to your Discord app) to display all 12 new Clawd GIFs.',
      }, null, 2);
    },
  },
  rpc_configure: {
    description: 'Deep-merge custom settings into claude-rpc config (appName, clientId, activityType, buttons, goals, budget, webhook, notify, triggers, showElapsed, showPartySize, hideWhenStale, githubButton, updateIntervalMs, rotationIntervalMs, etc.) and hot-reload immediately.',
    inputSchema: {
      type: 'object',
      properties: {
        patch: { type: 'object', description: 'JSON object of config keys to update' },
      },
      required: ['patch'],
      additionalProperties: false,
    },
    handler(args) {
      if (!isPlainObject(args.patch)) throw new Error('patch must be a JSON object');
      const next = saveConfigPatch(args.patch);
      return JSON.stringify({ ok: true, configPath: CONFIG_PATH, theme: next.theme, animationStyle: next.animationStyle, appName: next.appName, updatedKeys: Object.keys(args.patch) }, null, 2);
    },
  },
  rpc_set_custom_status: {
    description: 'Pin a custom Discord status text override (optionally with expiration in minutes), or pass clear:true to resume normal live templates.',
    inputSchema: {
      type: 'object',
      properties: {
        details: { type: 'string' },
        state: { type: 'string' },
        largeImageKey: { type: 'string' },
        largeImageText: { type: 'string' },
        durationMin: { type: 'number', description: 'Auto-expire after N minutes (omit for permanent until cleared)' },
        clear: { type: 'boolean' },
      },
      additionalProperties: false,
    },
    handler(args = {}) {
      if (args.clear) {
        saveConfigPatch({ customStatus: null });
        return 'Custom status cleared — resumed live templates.';
      }
      if (!args.details) throw new Error('Provide details or clear:true');
      const expiresAt = args.durationMin > 0 ? Date.now() + args.durationMin * 60_000 : null;
      saveConfigPatch({
        customStatus: {
          details: String(args.details).slice(0, 128),
          state: args.state ? String(args.state).slice(0, 128) : '',
          largeImageKey: args.largeImageKey || null,
          largeImageText: args.largeImageText || null,
          expiresAt,
        },
      });
      return `Custom status set: "${args.details}"${expiresAt ? ` (expires in ${args.durationMin}m)` : ''}.`;
    },
  },
  rpc_pause: {
    description: 'Snooze Discord Rich Presence for N minutes (or until rpc_resume).',
    inputSchema: {
      type: 'object',
      properties: { minutes: { type: 'number', description: 'Duration in minutes (default 60; 0 = until resumed)' } },
      additionalProperties: false,
    },
    handler(args = {}) {
      const mins = args.minutes ?? 60;
      const until = mins > 0 ? Date.now() + mins * 60_000 : Number.MAX_SAFE_INTEGER;
      setPause(until);
      resetTransmit();
      pushPresence();
      return mins > 0 ? `Presence paused for ${mins} minutes.` : 'Presence paused until resumed.';
    },
  },
  rpc_resume: {
    description: 'Resume Discord Rich Presence after a pause.',
    handler() {
      clearPause();
      resetTransmit();
      pushPresence();
      return 'Presence resumed.';
    },
  },
  rpc_dashboard: {
    description: 'Start or stop the built-in local web dashboard and settings UI inside this plugin session (auto-stops when Claude Code closes).',
    inputSchema: {
      type: 'object',
      properties: {
        action: { type: 'string', enum: ['start', 'stop', 'status'] },
        port: { type: 'number', description: 'Port (default 47474)' },
        open: { type: 'boolean', description: 'Open browser automatically (default false)' },
        page: { type: 'string', description: 'Optional path: /, /settings, /wrapped' },
      },
      additionalProperties: false,
    },
    async handler(args = {}) {
      const action = args.action || 'start';
      if (action === 'status') {
        return dashboardHandle ? `Dashboard running at ${dashboardHandle.url}` : 'Dashboard is not running.';
      }
      if (action === 'stop') {
        if (dashboardHandle) {
          await dashboardHandle.close();
          dashboardHandle = null;
          return 'Dashboard stopped.';
        }
        return 'Dashboard was not running.';
      }
      if (dashboardHandle) return `Dashboard already running at ${dashboardHandle.url}${args.page || ''}`;
      const { startDashboardServer } = await import('../engine/server/index.js');
      dashboardHandle = await startDashboardServer({
        port: args.port ?? 47474,
        openPath: args.page || '',
        open: !!args.open,
      });
      return `Dashboard started at ${dashboardHandle.url}${args.page || ''} (auto-stops when Claude Code exits).`;
    },
  },
  rpc_scan: {
    description: 'Trigger a fresh scan of Claude Code transcripts to update lifetime stats, heatmap, and streaks.',
    inputSchema: {
      type: 'object',
      properties: { force: { type: 'boolean' } },
      additionalProperties: false,
    },
    async handler(args = {}) {
      const res = await runBackgroundScan({ force: !!args.force });
      if (!res) return 'Scan already running or failed.';
      const agg = res.aggregate || {};
      return `Scan complete: ${res.scanned} parsed, ${res.skipped} cached, ${res.total} total — ${fmtH(agg.activeMs)} active, ${agg.sessions || 0} sessions.`;
    },
  },
  rpc_update: {
    description: 'Check or silently stage the latest ClaudeRPC update from GitHub (StromOG/ClaudeRPC). Updates apply cleanly on the next Claude launch via the versionless launcher.',
    inputSchema: {
      type: 'object',
      properties: {
        action: { type: 'string', enum: ['status', 'check', 'apply'] },
      },
      additionalProperties: false,
    },
    async handler(args = {}) {
      const action = args.action || 'status';
      if (action === 'status') {
        const s = readUpdateState();
        return JSON.stringify({
          currentVersion: PLUGIN_VERSION,
          enabled: process.env.CLAUDE_RPC_NO_AUTOUPDATE !== '1' && config.autoUpdate !== false && config.update?.auto !== false,
          ...s,
        }, null, 2);
      }
      const res = await runAutoUpdateCheck({
        currentVersion: PLUGIN_VERSION,
        config,
        force: true,
        apply: action === 'apply',
        log,
      });
      return JSON.stringify(res, null, 2);
    },
  },
  rpc_doctor: {
    description: 'Diagnose Discord IPC pipes, config validity, bundled animations, leader election, and legacy standalone exe hook conflicts.',
    handler() {
      const pipes = candidatePaths();
      const leader = readLeader();
      const gifsPresent = GIF_CATALOG.filter((g) => existsSync(join(ASSETS_DIR, g.file))).length;
      const legacyExePath = join(process.env.APPDATA || '', 'claude-rpc', 'bin', 'claude-rpc.exe');
      const legacyHooks = (() => {
        try {
          const s = JSON.parse(readFileSync(join(process.env.USERPROFILE || process.env.HOME || '', '.claude', 'settings.json'), 'utf8'));
          return JSON.stringify(s.hooks || {}).includes('_claudeRpc');
        } catch { return false; }
      })();
      return JSON.stringify({
        nodeVersion: process.version,
        platform: process.platform,
        pluginVersion: PLUGIN_VERSION,
        configPath: CONFIG_PATH,
        configExists: existsSync(CONFIG_PATH),
        clientIdValid: /^\d{17,21}$/.test(String(config.clientId || '')),
        discordIpcCandidates: pipes,
        connected,
        discordUser,
        bridgeClient,
        isLeader: elector.isLeader,
        leader,
        bundledGifs: `${gifsPresent}/${GIF_CATALOG.length}`,
        legacyStandaloneHooksDetected: legacyHooks,
        legacyExeExists: process.platform === 'win32' ? existsSync(legacyExePath) : false,
        lastError,
      }, null, 2);
    },
  },
  get_lifetime_stats: {
    description: 'Overall all-time Claude Code stats: active hours, sessions, current/longest streak, total tokens, estimated cost, top language.',
    handler() {
      const agg = requireAggregate(aggregate);
      if (!agg) return 'No stats yet — run rpc_scan to build your history.';
      const tokens = (agg.inputTokens || 0) + (agg.outputTokens || 0) + (agg.cacheReadTokens || 0) + (agg.cacheWriteTokens || 0);
      const lang = Object.entries(agg.languages || {}).sort((a, b) => (b[1].edits || 0) - (a[1].edits || 0))[0];
      return [
        `Active time:   ${fmtH(agg.activeMs)}`,
        `Sessions:      ${fmtNum(agg.sessions || 0)}`,
        `Streak:        ${agg.streak || 0} days (best ${agg.longestStreak || 0})`,
        `Prompts:       ${fmtNum(agg.userMessages || 0)}`,
        `Tokens:        ${fmtNum(tokens)}`,
        `Est. cost:     $${(agg.estimatedCost || 0).toFixed(2)}`,
        `Top language:  ${lang ? `${lang[0]} (${fmtNum(lang[1].edits)} edits)` : '—'}`,
        `Since:         day ${agg.daysSinceFirst || 0}`,
      ].join('\n');
    },
  },
  get_today: {
    description: "Today's Claude Code activity: active hours, prompts, tool calls, tokens, estimated cost.",
    handler() {
      const agg = requireAggregate(aggregate);
      if (!agg) return 'No stats yet — run rpc_scan to build your history.';
      const today = (agg.byDay || {})[dayKey(Date.now())] || {};
      const tokens = (today.inputTokens || 0) + (today.outputTokens || 0) + (today.cacheReadTokens || 0) + (today.cacheWriteTokens || 0);
      return [
        `Active time:  ${fmtH(today.activeMs)}`,
        `Prompts:      ${today.userMessages || 0}`,
        `Tool calls:   ${today.toolCalls || 0}`,
        `Tokens:       ${fmtNum(tokens)}`,
        `Est. cost:    $${(today.cost || 0).toFixed(2)}`,
      ].join('\n');
    },
  },
  get_top_files: {
    description: 'Most-edited files all-time, with edit counts and recency.',
    handler() {
      const agg = requireAggregate(aggregate);
      if (!agg) return 'No stats yet — run rpc_scan to build your history.';
      const list = (agg.topEditedFiles || []).slice(0, 10);
      if (!list.length) return 'No edited files recorded yet.';
      return list.map((f, i) => {
        const name = String(f.path || '').replace(/\\/g, '/').split('/').pop();
        const age = f.daysSinceLastEdit == null ? '' : f.daysSinceLastEdit === 0 ? ' · today' : ` · ${f.daysSinceLastEdit}d ago`;
        return `${i + 1}. ${name} — ${f.count} edits${age}`;
      }).join('\n');
    },
  },
  get_model_split: {
    description: 'Per-model breakdown of spend, tokens, and turns across all Claude Code history.',
    handler() {
      const agg = requireAggregate(aggregate);
      if (!agg) return 'No stats yet — run rpc_scan to build your history.';
      const split = agg.modelSplit || [];
      if (!split.length) return 'No model usage recorded yet.';
      return split.map((m) => `${m.model}: $${(m.cost || 0).toFixed(2)} (${Math.round((m.costPct || 0) * 100)}%) · ${fmtNum(m.tokens)} tokens · ${m.turns} turns`).join('\n');
    },
  },
  get_recap: {
    description: 'Standup-ready recap of a day or week of Claude Code work.',
    inputSchema: {
      type: 'object',
      properties: { range: { type: 'string', description: 'today | yesterday | week | YYYY-MM-DD' } },
      additionalProperties: false,
    },
    handler(args = {}) {
      const agg = requireAggregate(aggregate);
      if (!agg) return 'No stats yet — run rpc_scan to build your history.';
      const spec = args?.range || 'yesterday';
      const r = buildRecap(agg, spec);
      if (!r) return `Unknown range "${spec}" — use today, yesterday, week, or YYYY-MM-DD.`;
      return renderRecapMarkdown(r);
    },
  },
};

function toolList() {
  return Object.entries(TOOLS).map(([name, t]) => ({
    name,
    description: t.description,
    inputSchema: t.inputSchema || { type: 'object', properties: {}, additionalProperties: false },
  }));
}

// ── Shutdown ────────────────────────────────────────────────────────────────
async function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const t of timers) clearInterval(t);
  timers.length = 0;
  if (flushTimer) clearTimeout(flushTimer);
  if (reconnectTimer) clearTimeout(reconnectTimer);
  for (const w of watchers) { try { w.close(); } catch { /* ignore */ } }
  try {
    if (connected && client?.user) await Promise.race([client.user.clearActivity(), new Promise((r) => setTimeout(r, 400))]);
  } catch { /* best-effort */ }
  disconnectIpc();
  elector.release();
  if (dashboardHandle) {
    try { await Promise.race([dashboardHandle.close(), new Promise((r) => setTimeout(r, 400))]); } catch { /* ignore */ }
    dashboardHandle = null;
  }
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
process.on('SIGHUP', shutdown);
process.on('uncaughtException', (e) => { log('uncaughtException:', e?.message || String(e)); });
process.on('unhandledRejection', (e) => { log('unhandledRejection:', e?.message || String(e)); });

// ── Boot Embedded RPC Engine ────────────────────────────────────────────────
function bootEngine() {
  sweepStaleStateTmp();
  sweepStaleSessionStates();
  watchFiles();
  refreshLiveSessions();

  // Leader election + instant Discord IPC start
  if (elector.tryAcquire()) {
    log(`Acquired Discord IPC leadership (pid ${process.pid})`);
    connect();
  }
  trackTimer(setInterval(leaderTick, 1500));

  // Animation + rotation + presence tick (default 8000ms) for smooth, calm
  // updates well under Discord's 4-per-20s SET_ACTIVITY ceiling.
  const tickMs = Math.max(4000, config.updateIntervalMs || 8000);
  trackTimer(setInterval(() => {
    animTick = (animTick + 1) % 10000;
    pushPresence();
  }, tickMs));

  // Parent-process watchdog: guarantees Discord presence clears and this process
  // exits even if Claude Code is force-killed without closing stdin cleanly.
  const parentPid = process.ppid;
  if (parentPid > 1) {
    trackTimer(setInterval(() => {
      try {
        process.kill(parentPid, 0);
      } catch (e) {
        if (e?.code === 'ESRCH') {
          log(`Parent process ${parentPid} exited — shutting down`);
          shutdown();
        }
      }
    }, 2000));
  }

  // Periodic background transcript scan + live sessions + usage poll
  trackTimer(setInterval(refreshLiveSessions, 30_000));
  trackTimer(setInterval(() => runBackgroundScan({ force: false }), Math.max(60_000, (config.rescanIntervalSec || 300) * 1000)));
  trackTimer(setInterval(runUsagePoll, Math.max(5 * 60_000, (config.usage?.pollIntervalMin || 10) * 60_000)));
  // Silent smart auto-update check (25s after boot, then every checkIntervalHours)
  const checkUpdate = () => runAutoUpdateCheck({ currentVersion: PLUGIN_VERSION, config, log }).catch(() => {});
  setTimeout(checkUpdate, 25_000).unref?.();
  trackTimer(setInterval(checkUpdate, Math.max(1, Number(config.update?.checkIntervalHours) || 6) * 3_600_000));
  setTimeout(() => runBackgroundScan({ force: false }), 1500).unref?.();
  setTimeout(runUsagePoll, 10_000).unref?.();
}

// ── Stdio JSON-RPC MCP Server ───────────────────────────────────────────────
function runMcpStdio() {
  let buf = '';
  const MAX_BUF = 4 * 1024 * 1024;
  const DEFAULT_PROTOCOL = '2024-11-05';
  const SUPPORTED = new Set([DEFAULT_PROTOCOL, '2025-03-26', '2025-06-18']);
  const send = (msg) => process.stdout.write(JSON.stringify(msg) + '\n');
  const reply = (id, result) => send({ jsonrpc: '2.0', id, result });
  const replyErr = (id, code, message) => send({ jsonrpc: '2.0', id, error: { code, message } });

  async function handle(msg) {
    const { id, method, params } = msg;
    if (method === 'initialize') {
      const requested = params?.protocolVersion;
      return reply(id, {
        protocolVersion: SUPPORTED.has(requested) ? requested : DEFAULT_PROTOCOL,
        capabilities: { tools: {} },
        serverInfo: { name: 'ClaudeRPC', version: PLUGIN_VERSION },
      });
    }
    if (method === 'notifications/initialized' || method === 'notifications/cancelled') return;
    if (method === 'tools/list') return reply(id, { tools: toolList() });
    if (method === 'tools/call') {
      const name = params?.name;
      if (!name) return replyErr(id, -32602, 'missing tool name');
      const tool = TOOLS[name];
      if (!tool) return replyErr(id, -32602, `unknown tool: ${name}`);
      try {
        const result = await tool.handler(params?.arguments || {});
        return reply(id, { content: [{ type: 'text', text: String(result) }], isError: false });
      } catch (e) {
        return reply(id, { content: [{ type: 'text', text: `Error: ${e.message}` }], isError: true });
      }
    }
    if (method === 'ping') return reply(id, {});
    if (id !== undefined) replyErr(id, -32601, `method not found: ${method}`);
  }

  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (chunk) => {
    buf += chunk;
    let nl;
    while ((nl = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (!line) continue;
      let msg;
      try { msg = JSON.parse(line); } catch { continue; }
      Promise.resolve(handle(msg)).catch((e) => log('mcp error:', e.message));
    }
    if (buf.length > MAX_BUF) buf = '';
  });
  process.stdin.on('end', shutdown);
  process.stdin.on('close', shutdown);
  process.stdin.on('error', shutdown);
}

bootEngine();
runMcpStdio();
log(`ClaudeRPC v${PLUGIN_VERSION} ready (pid ${process.pid}, zero external daemon)`);
