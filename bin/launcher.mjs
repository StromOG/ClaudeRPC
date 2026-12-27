#!/usr/bin/env node
// Version-agnostic launcher for ClaudeRPC inside Claude Desktop.
// Dynamically locates the newest installed version in ~/.claude/plugins/cache/ClaudeRPC/ClaudeRPC/*
// and falls back to ~/.claude/plugins/marketplaces/ClaudeRPC so future plugin or
// Claude Desktop updates NEVER break claude_desktop_config.json.

import { readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { pathToFileURL } from 'node:url';

function parseSemver(v) {
  const m = String(v).match(/^(\d+)\.(\d+)\.(\d+)/);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : [0, 0, 0];
}

function compareSemverDesc(a, b) {
  const pa = parseSemver(a);
  const pb = parseSemver(b);
  for (let i = 0; i < 3; i++) {
    if (pb[i] !== pa[i]) return pb[i] - pa[i];
  }
  return b.localeCompare(a);
}

function findEntrypoint() {
  const home = homedir();
  const cacheRoot = join(home, '.claude', 'plugins', 'cache', 'ClaudeRPC', 'ClaudeRPC');
  if (existsSync(cacheRoot)) {
    try {
      const versions = readdirSync(cacheRoot)
        .filter((d) => existsSync(join(cacheRoot, d, 'bin', 'rpc-mcp.mjs')))
        .sort(compareSemverDesc);
      if (versions.length) return join(cacheRoot, versions[0], 'bin', 'rpc-mcp.mjs');
    } catch { /* fall through */ }
  }
  const market = join(home, '.claude', 'plugins', 'marketplaces', 'ClaudeRPC', 'bin', 'rpc-mcp.mjs');
  if (existsSync(market)) return market;
  throw new Error('ClaudeRPC plugin entrypoint not found. Run: /plugin install ClaudeRPC@ClaudeRPC');
}

const entry = findEntrypoint();
await import(pathToFileURL(entry).href);
