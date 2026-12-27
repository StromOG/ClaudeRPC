import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

import { TEXT_ANIMATIONS, GIF_CATALOG, GIF_PACKS, getAnimationFrame, renderBar, resolveAssetUrl, statusAssetKeyFor } from '../engine/animations.js';
import { THEMES, resolveThemeByStatus } from '../engine/themes.js';
import { LeaderElector } from '../engine/leader.js';
import { classifySubStatus, processHookEvent } from '../engine/hook.js';
import { readState, statePathFor } from '../engine/state.js';
import { buildVars, fillTemplate, applyError } from '../engine/format.js';
import { DEFAULT_CONFIG } from '../engine/default-config.js';
import { encodeFrame, createFrameDecoder, formatActivity } from '../engine/discord-ipc.js';
import { parseSemver, isNewerVersion } from '../engine/auto-update.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

test('plugin manifests and referenced files are valid', () => {
  const plugin = JSON.parse(readFileSync(join(ROOT, '.claude-plugin', 'plugin.json'), 'utf8'));
  const market = JSON.parse(readFileSync(join(ROOT, '.claude-plugin', 'marketplace.json'), 'utf8'));
  const mcp = JSON.parse(readFileSync(join(ROOT, '.mcp.json'), 'utf8'));
  const hooks = JSON.parse(readFileSync(join(ROOT, 'hooks', 'hooks.json'), 'utf8'));
  const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));

  assert.equal(plugin.name, 'ClaudeRPC');
  assert.equal(market.plugins[0].name, 'ClaudeRPC');
  assert.equal(pkg.type, 'module');
  assert.deepEqual(pkg.dependencies, {});
  assert.ok(mcp.mcpServers['ClaudeRPC']);
  assert.ok(existsSync(join(ROOT, 'bin', 'rpc-mcp.mjs')));
  assert.ok(existsSync(join(ROOT, 'bin', 'hook.mjs')));
  assert.equal(Object.keys(hooks.hooks).length, 12);
});

test('all 16 Clawd GIF animations exist and are valid GIF files', () => {
  assert.equal(GIF_CATALOG.length, 16);
  for (const g of GIF_CATALOG) {
    const p = join(ROOT, 'assets', 'animations', g.file);
    assert.ok(existsSync(p), `Missing GIF: ${g.file}`);
    const buf = readFileSync(p);
    assert.ok(buf.length > 5000, `GIF unexpectedly small: ${g.file}`);
    const hdr = buf.subarray(0, 6).toString('ascii');
    assert.ok(hdr === 'GIF89a' || hdr === 'GIF87a', `Invalid GIF header for ${g.file}: ${hdr}`);
  }
});

test('text animations, progress bars, and asset URL resolution', () => {
  assert.ok(Object.keys(TEXT_ANIMATIONS).length >= 9);
  assert.equal(getAnimationFrame('sparkle', 0, 'working'), '✦');
  assert.equal(getAnimationFrame('none', 3, 'working'), '');
  assert.equal(getAnimationFrame('sparkle', 0, 'stale'), '');
  assert.equal(renderBar(0, 5), '░░░░░');
  assert.equal(renderBar(60, 5), '▓▓▓░░');
  assert.equal(renderBar(100, 5), '▓▓▓▓▓');

  assert.equal(resolveAssetUrl('https://example.com/a.gif', {}, 'working'), 'https://example.com/a.gif');
  assert.equal(resolveAssetUrl('my_asset_key', {}, 'working'), 'my_asset_key');
  assert.equal(resolveAssetUrl('clawd-shipped.gif', { assetsBaseUrl: 'https://cdn.example.com/anim/' }, 'shipped'), 'https://cdn.example.com/anim/clawd-shipped.gif');
  assert.match(resolveAssetUrl('clawd-shipped.gif', {}, 'shipped'), /^https:\/\/raw\.githubusercontent\.com\/StromOG\/ClaudeRPC\/main\/assets\/animations\/clawd-shipped\.gif$/);
  assert.ok(existsSync(join(ROOT, 'bin', 'launcher.mjs')));
  assert.ok(existsSync(join(ROOT, 'scripts', 'setup-desktop.mjs')));

  const extended = {
    ...DEFAULT_CONFIG,
    assetsBaseUrl: 'https://cdn.example.com/clawd',
    statusAssets: GIF_PACKS['clawd-extended'].statusAssets,
    modelAssets: GIF_PACKS['clawd-extended'].modelAssets,
  };
  assert.equal(statusAssetKeyFor(extended, 'working', 'debugging', 'claude-opus-4-6'), 'https://cdn.example.com/clawd/clawd-debugging.gif');
  assert.equal(statusAssetKeyFor(extended, 'shipped', null, 'claude-opus-4-6'), 'https://cdn.example.com/clawd/clawd-shipped.gif');
  assert.equal(statusAssetKeyFor({ ...extended, statusAssets: {} }, 'working', null, 'claude-opus-4-6'), 'https://cdn.example.com/clawd/clawd-opus.gif');
});

test('all 7 themes have required status templates', () => {
  const names = Object.keys(THEMES);
  assert.deepEqual(names, ['default', 'cyber', 'cozy', 'minimal', 'nerd', 'stealth', 'flex']);
  for (const name of names) {
    const t = THEMES[name];
    for (const s of ['working', 'thinking', 'compacting', 'shipped', 'error', 'notification', 'idle']) {
      assert.ok(t.byStatus[s]?.details, `Theme ${name} missing details for ${s}`);
    }
    const resolved = resolveThemeByStatus({ theme: name, themeOverride: true });
    assert.ok(resolved.working.details);
  }
  // Legacy presence.byStatus is ignored by default so animations stay active
  const animated = resolveThemeByStatus({ theme: 'default', presence: { byStatus: { working: { details: 'Legacy static' } } } });
  assert.ok(animated.working.details.includes('{animFrame}'));
  const legacy = resolveThemeByStatus({ theme: 'default', useLegacyTemplates: true, presence: { byStatus: { working: { details: 'Legacy static' } } } });
  assert.equal(legacy.working.details, 'Legacy static');
  // Smooth idle GIF showcase rotates distinct Clawd animations across frames
  assert.equal(THEMES.default.byStatus.idle.largeImageKey, 'clawd-coffee.gif');
  assert.ok(THEMES.default.byStatus.idle.rotation.every((r) => typeof r.largeImageKey === 'string' && r.largeImageKey.endsWith('.gif')));
  assert.equal(DEFAULT_CONFIG.updateIntervalMs, 8000);
  assert.equal(DEFAULT_CONFIG.rotationIntervalMs, 22000);
  assert.equal(DEFAULT_CONFIG.gifShowcase, true);
});

test('leader election enforces single active leader and clean failover', () => {
  const dir = mkdtempSync(join(tmpdir(), 'rpc-leader-test-'));
  try {
    const lockPath = join(dir, 'leader.json');
    const a = new LeaderElector({ pid: process.pid, path: lockPath, staleMs: 500 });
    const b = new LeaderElector({ pid: 999999, path: lockPath, staleMs: 500 });
    assert.equal(a.tryAcquire(1000), true);
    assert.equal(b.tryAcquire(1100), false);
    assert.equal(a.heartbeat(1200), true);
    a.release();
    assert.equal(b.tryAcquire(1300), true);
    b.release();
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('hook sub-status classification and lifecycle state transitions', () => {
  assert.equal(classifySubStatus('Read', {}), 'reading');
  assert.equal(classifySubStatus('Edit', {}), 'editing');
  assert.equal(classifySubStatus('Grep', {}), 'searching');
  assert.equal(classifySubStatus('Agent', {}), 'subagent');
  assert.equal(classifySubStatus('Bash', { command: 'npm test' }), 'debugging');
  assert.equal(classifySubStatus('Bash', { command: 'ls -la' }), 'terminal');
  assert.equal(classifySubStatus('mcp__github__list', {}), 'mcp');

  const sid = `test-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  const t0 = Date.now() - 1000;
  try {
    processHookEvent('SessionStart', { session_id: sid, cwd: ROOT, model: 'claude-opus-4-6' }, t0);
    processHookEvent('UserPromptSubmit', { session_id: sid, cwd: ROOT }, t0 + 10);
    assert.equal(readState(sid).status, 'thinking');
    processHookEvent('PreToolUse', { session_id: sid, tool_name: 'Bash', tool_input: { command: 'pytest -q' } }, t0 + 20);
    assert.equal(readState(sid).subStatus, 'debugging');
    processHookEvent('PostToolUseFailure', { session_id: sid, tool_name: 'Bash', tool_input: { command: 'pytest -q' } }, t0 + 30);
    const afterFail = readState(sid);
    assert.equal(afterFail.lastErrorSummary, 'Bash failed');
    const promoted = applyError({ ...afterFail, status: 'working' }, DEFAULT_CONFIG);
    assert.equal(promoted.status, 'error');
    const vars = buildVars({ ...afterFail, status: 'working', _animTick: 2 }, DEFAULT_CONFIG, {});
    assert.equal(vars.animFrame, '✶');
    assert.ok(fillTemplate('{animFrame} Working in {project}', vars).includes('ClaudeRPC'));
    processHookEvent('SessionEnd', { session_id: sid }, t0 + 40);
    assert.equal(readState(sid).claudeClosed, true);
  } finally {
    try { rmSync(statePathFor(sid), { force: true }); } catch { /* ignore */ }
  }
});

test('discord IPC frame round-trip and activity formatting', () => {
  const frame = encodeFrame(1, { cmd: 'SET_ACTIVITY', nonce: 'abc' });
  const decode = createFrameDecoder();
  const out = decode(frame);
  assert.equal(out.length, 1);
  assert.equal(out[0].op, 1);
  assert.equal(out[0].data.nonce, 'abc');
  const payload = formatActivity({ name: 'Claude Code', details: 'Testing', state: 'OK' }, 123);
  assert.equal(payload.pid, 123);
  assert.equal(payload.activity.details, 'Testing');
});

test('auto-updater semver comparison works cleanly', () => {
  assert.deepEqual(parseSemver('v3.3.1'), [3, 3, 1]);
  assert.equal(isNewerVersion('3.3.1', '3.3.0'), true);
  assert.equal(isNewerVersion('4.0.0', '3.9.9'), true);
  assert.equal(isNewerVersion('3.3.0', '3.3.0'), false);
  assert.equal(isNewerVersion('3.2.9', '3.3.0'), false);
  assert.ok(existsSync(join(ROOT, 'engine', 'auto-update.js')));
});

test('MCP server responds over stdio, exposes 18 tools, and exits cleanly on EOF', async () => {
  const child = spawn(process.execPath, [join(ROOT, 'bin', 'rpc-mcp.mjs')], {
    stdio: ['pipe', 'pipe', 'pipe'],
    env: { ...process.env, CLAUDE_RPC_NO_AUTOSTART: '1' },
  });

  const replies = [];
  let buf = '';
  child.stdout.setEncoding('utf8');
  child.stdout.on('data', (chunk) => {
    buf += chunk;
    let nl;
    while ((nl = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (line) replies.push(JSON.parse(line));
    }
  });

  const send = (obj) => child.stdin.write(JSON.stringify(obj) + '\n');
  send({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-03-26' } });
  send({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
  send({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'rpc_list_animations', arguments: {} } });
  send({ jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'rpc_preview', arguments: { theme: 'cyber', animationStyle: 'wave', status: 'working' } } });
  send({ jsonrpc: '2.0', id: 5, method: 'tools/call', params: { name: 'rpc_doctor', arguments: {} } });
  send({ jsonrpc: '2.0', id: 6, method: 'tools/call', params: { name: 'rpc_dashboard', arguments: { action: 'start', port: 0 } } });

  const waitFor = async (count) => {
    const deadline = Date.now() + 8000;
    while (replies.length < count && Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 50));
    }
    assert.ok(replies.length >= count, `Expected ${count} replies, got ${replies.length}`);
  };

  try {
    await waitFor(6);
    const byId = new Map(replies.map((r) => [r.id, r]));
    assert.equal(byId.get(1).result.serverInfo.name, 'ClaudeRPC');
    assert.equal(byId.get(2).result.tools.length, 18);
    const anims = JSON.parse(byId.get(3).result.content[0].text);
    assert.equal(anims.bundledGifs.length, 16);
    const preview = JSON.parse(byId.get(4).result.content[0].text);
    assert.equal(preview.theme, 'cyber');
    assert.equal(preview.animationStyle, 'wave');
    const doc = JSON.parse(byId.get(5).result.content[0].text);
    assert.equal(doc.bundledGifs, '16/16');
    assert.match(byId.get(6).result.content[0].text, /http:\/\/127\.0\.0\.1:\d+/);

    send({ jsonrpc: '2.0', id: 7, method: 'tools/call', params: { name: 'rpc_dashboard', arguments: { action: 'stop' } } });
    await waitFor(7);
    const byId2 = new Map(replies.map((r) => [r.id, r]));
    assert.equal(byId2.get(7).result.content[0].text, 'Dashboard stopped.');

    // Closing stdin must terminate the process cleanly (no orphan daemon)
    const exitCode = await new Promise((resolveExit) => {
      child.once('exit', (code) => resolveExit(code));
      child.stdin.end();
    });
    assert.equal(exitCode, 0);
  } finally {
    if (child.exitCode === null) child.kill();
  }
});
