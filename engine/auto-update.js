// Silent smart auto-updater for ClaudeRPC.
// Checks StromOG/ClaudeRPC for newer releases in the background (zero deps),
// stages and validates the update into the versioned plugin cache, and lets
// the version-agnostic launcher switch cleanly on the next Claude launch.
// Never interrupts an active session and never touches user config/stats.

import { existsSync, mkdirSync, readFileSync, writeFileSync, rmSync, readdirSync, renameSync } from 'node:fs';
import { join } from 'node:path';
import { homedir, tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { DATA_DIR } from './paths.js';
import { writeFileAtomic } from './atomic-rename.js';

export const REPO = 'StromOG/ClaudeRPC';
export const UPDATE_STATE_PATH = join(DATA_DIR, 'auto-update-state.json');
const DEFAULT_INTERVAL_HOURS = 6;
const RELEASE_API_URL = `https://api.github.com/repos/${REPO}/releases/latest`;
const MANIFEST_RAW_URL = `https://raw.githubusercontent.com/${REPO}/main/.claude-plugin/plugin.json`;
const MAIN_TARBALL_URL = `https://github.com/${REPO}/archive/refs/heads/main.tar.gz`;

export function parseSemver(v) {
  const m = String(v || '').trim().replace(/^v/i, '').match(/^(\d+)\.(\d+)\.(\d+)/);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : [0, 0, 0];
}

export function isNewerVersion(remote, current) {
  const r = parseSemver(remote);
  const c = parseSemver(current);
  for (let i = 0; i < 3; i++) {
    if (r[i] !== c[i]) return r[i] > c[i];
  }
  return false;
}

export function readUpdateState(path = UPDATE_STATE_PATH) {
  try { return JSON.parse(readFileSync(path, 'utf8')); } catch { return {}; }
}

function saveUpdateState(patch, path = UPDATE_STATE_PATH) {
  try {
    mkdirSync(DATA_DIR, { recursive: true });
    const next = { ...readUpdateState(path), ...patch };
    writeFileAtomic(path, JSON.stringify(next, null, 2) + '\n');
    return next;
  } catch {
    return patch;
  }
}

export async function fetchLatestVersion({ timeoutMs = 8000 } = {}) {
  const headers = { 'user-agent': 'ClaudeRPC-auto-updater', accept: 'application/vnd.github+json' };
  try {
    const res = await fetch(RELEASE_API_URL, { headers, signal: AbortSignal.timeout(timeoutMs) });
    if (res.ok) {
      const json = await res.json();
      const tag = String(json?.tag_name || '').trim().replace(/^v/i, '');
      if (/^\d+\.\d+\.\d+/.test(tag)) return { version: tag, source: 'release', url: json.html_url || null };
    }
  } catch { /* fall back to raw manifest */ }

  try {
    const res = await fetch(MANIFEST_RAW_URL, { headers, signal: AbortSignal.timeout(timeoutMs) });
    if (res.ok) {
      const manifest = await res.json();
      const ver = String(manifest?.version || '').trim().replace(/^v/i, '');
      if (/^\d+\.\d+\.\d+/.test(ver)) return { version: ver, source: 'main', url: `https://github.com/${REPO}` };
    }
  } catch { /* offline */ }

  return null;
}

function tryUpdateMarketplaceGit() {
  const marketDir = join(homedir(), '.claude', 'plugins', 'marketplaces', 'ClaudeRPC');
  if (!existsSync(join(marketDir, '.git'))) return false;
  try {
    const r = spawnSync('git', ['-C', marketDir, 'pull', '--ff-only', '-q'], {
      timeout: 20_000,
      windowsHide: true,
      stdio: 'ignore',
    });
    return r.status === 0;
  } catch {
    return false;
  }
}

function updateInstalledPluginsJson(newVersion, installPath) {
  const regPath = join(homedir(), '.claude', 'plugins', 'installed_plugins.json');
  if (!existsSync(regPath)) return;
  try {
    const reg = JSON.parse(readFileSync(regPath, 'utf8'));
    const entry = reg?.plugins?.['ClaudeRPC@ClaudeRPC']?.[0];
    if (!entry) return;
    entry.version = newVersion;
    entry.installPath = installPath;
    entry.lastUpdated = new Date().toISOString();
    writeFileAtomic(regPath, JSON.stringify(reg, null, 2) + '\n');
  } catch { /* best-effort */ }
}

export async function downloadAndStageUpdate(newVersion, { timeoutMs = 30_000 } = {}) {
  const cacheRoot = join(homedir(), '.claude', 'plugins', 'cache', 'ClaudeRPC', 'ClaudeRPC');
  const finalDir = join(cacheRoot, newVersion);
  if (existsSync(join(finalDir, 'bin', 'rpc-mcp.mjs'))) {
    updateInstalledPluginsJson(newVersion, finalDir);
    return { ok: true, alreadyStaged: true, installPath: finalDir };
  }

  mkdirSync(cacheRoot, { recursive: true });
  const tmpArchive = join(tmpdir(), `clauderpc-${newVersion}-${process.pid}.tar.gz`);
  const stageDir = join(cacheRoot, `.stage-${newVersion}-${process.pid}`);
  try {
    const res = await fetch(MAIN_TARBALL_URL, {
      headers: { 'user-agent': 'ClaudeRPC-auto-updater' },
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return { ok: false, reason: `download HTTP ${res.status}` };
    const buf = Buffer.from(await res.arrayBuffer());
    writeFileSync(tmpArchive, buf);

    rmSync(stageDir, { recursive: true, force: true });
    mkdirSync(stageDir, { recursive: true });

    const ex = spawnSync('tar', ['-xzf', tmpArchive, '-C', stageDir], {
      timeout: 30_000,
      windowsHide: true,
      stdio: 'ignore',
    });
    if (ex.status !== 0) return { ok: false, reason: 'tar extraction failed' };

    const entries = readdirSync(stageDir);
    const extracted = entries.length === 1 ? join(stageDir, entries[0]) : stageDir;
    const required = [
      join(extracted, '.claude-plugin', 'plugin.json'),
      join(extracted, 'bin', 'rpc-mcp.mjs'),
      join(extracted, 'engine', 'discord-ipc.js'),
    ];
    if (!required.every((p) => existsSync(p))) {
      return { ok: false, reason: 'staged archive missing required plugin files' };
    }
    // Sanity-parse manifest before promoting
    const manifest = JSON.parse(readFileSync(join(extracted, '.claude-plugin', 'plugin.json'), 'utf8'));
    if (!manifest?.name || !manifest?.version) {
      return { ok: false, reason: 'staged plugin.json invalid' };
    }

    // Keep rollback copy — never overwrite an existing version dir
    if (!existsSync(finalDir)) {
      renameSync(extracted, finalDir);
    }
    updateInstalledPluginsJson(newVersion, finalDir);
    return { ok: true, installPath: finalDir };
  } catch (e) {
    return { ok: false, reason: e?.message || String(e) };
  } finally {
    try { rmSync(tmpArchive, { force: true }); } catch { /* ignore */ }
    try { rmSync(stageDir, { recursive: true, force: true }); } catch { /* ignore */ }
  }
}

export async function runAutoUpdateCheck({
  currentVersion,
  config = {},
  force = false,
  apply = true,
  log = () => {},
} = {}) {
  const enabled = process.env.CLAUDE_RPC_NO_AUTOUPDATE !== '1'
    && config.autoUpdate !== false
    && config.update?.auto !== false;

  if (!enabled && !force) {
    return { ok: true, skipped: true, reason: 'disabled' };
  }

  const state = readUpdateState();
  const intervalHours = Math.max(1, Number(config.update?.checkIntervalHours) || DEFAULT_INTERVAL_HOURS);
  const due = force || !state.lastCheckedAt || (Date.now() - state.lastCheckedAt >= intervalHours * 3_600_000);
  if (!due) {
    return {
      ok: true,
      skipped: true,
      reason: 'not-due',
      currentVersion,
      latestVersion: state.latestVersion || currentVersion,
      pendingRestartVersion: state.pendingRestartVersion || null,
      lastCheckedAt: state.lastCheckedAt,
    };
  }

  const remote = await fetchLatestVersion();
  const now = Date.now();
  if (!remote) {
    saveUpdateState({ lastCheckedAt: now, lastStatus: 'offline' });
    return { ok: false, reason: 'offline' };
  }

  if (!isNewerVersion(remote.version, currentVersion)) {
    saveUpdateState({
      lastCheckedAt: now,
      latestVersion: remote.version,
      lastStatus: 'up-to-date',
      ...(state.pendingRestartVersion && !isNewerVersion(state.pendingRestartVersion, currentVersion)
        ? { pendingRestartVersion: null }
        : {}),
    });
    return { ok: true, updated: false, currentVersion, latestVersion: remote.version, status: 'up-to-date' };
  }

  if (!apply) {
    saveUpdateState({ lastCheckedAt: now, latestVersion: remote.version, lastStatus: 'update-available' });
    return { ok: true, updated: false, available: true, currentVersion, latestVersion: remote.version, source: remote.source };
  }

  log(`auto-update: ${currentVersion} → ${remote.version} available — staging silently`);
  tryUpdateMarketplaceGit();
  const staged = await downloadAndStageUpdate(remote.version);
  if (!staged.ok) {
    saveUpdateState({ lastCheckedAt: now, latestVersion: remote.version, lastStatus: `failed: ${staged.reason}` });
    log(`auto-update failed: ${staged.reason}`);
    return { ok: false, updated: false, currentVersion, latestVersion: remote.version, reason: staged.reason };
  }

  saveUpdateState({
    lastCheckedAt: now,
    latestVersion: remote.version,
    pendingRestartVersion: remote.version,
    lastUpdatedAt: now,
    lastStatus: 'staged',
  });
  log(`auto-update staged v${remote.version} — launcher will switch automatically on next launch`);
  return {
    ok: true,
    updated: true,
    currentVersion,
    latestVersion: remote.version,
    pendingRestartVersion: remote.version,
    installPath: staged.installPath,
  };
}
