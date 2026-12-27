#!/usr/bin/env node
// Cross-platform setup helper: installs the version-agnostic ClaudeRPC launcher
// into the user config dir and wires it into every existing Claude Desktop config
// so ClaudeRPC starts when Claude Desktop opens and stops when it closes.

import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync, renameSync, readdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

function configDir() {
  if (process.platform === 'win32') return join(process.env.APPDATA || join(homedir(), 'AppData', 'Roaming'), 'claude-rpc');
  if (process.platform === 'darwin') return join(homedir(), 'Library', 'Application Support', 'claude-rpc');
  return join(process.env.XDG_CONFIG_HOME || join(homedir(), '.config'), 'claude-rpc');
}

function desktopConfigs() {
  const home = homedir();
  const list = [];
  if (process.platform === 'win32') {
    const local = process.env.LOCALAPPDATA || join(home, 'AppData', 'Local');
    const appdata = process.env.APPDATA || join(home, 'AppData', 'Roaming');
    list.push(join(local, 'Claude-3p', 'claude_desktop_config.json'));
    list.push(join(appdata, 'Claude', 'claude_desktop_config.json'));
    const pkgRoot = join(local, 'Packages');
    if (existsSync(pkgRoot)) {
      for (const name of readdirSync(pkgRoot)) {
        if (/^Claude_/i.test(name)) {
          list.push(join(pkgRoot, name, 'LocalCache', 'Roaming', 'Claude', 'claude_desktop_config.json'));
        }
      }
    }
  } else if (process.platform === 'darwin') {
    list.push(join(home, 'Library', 'Application Support', 'Claude', 'claude_desktop_config.json'));
  } else {
    list.push(join(process.env.XDG_CONFIG_HOME || join(home, '.config'), 'Claude', 'claude_desktop_config.json'));
  }
  return list.filter((p) => existsSync(p));
}

const dir = configDir();
mkdirSync(dir, { recursive: true });
const launcherDst = join(dir, 'clauderpc-launcher.mjs');
copyFileSync(join(ROOT, 'bin', 'launcher.mjs'), launcherDst);
console.log(`Installed version-agnostic launcher: ${launcherDst}`);

const targets = desktopConfigs();
if (!targets.length) {
  console.log('No Claude Desktop config files found (Claude Code plugin mode still works automatically).');
  process.exit(0);
}

for (const cfgPath of targets) {
  const raw = readFileSync(cfgPath, 'utf8');
  const cfg = JSON.parse(raw);
  cfg.mcpServers = cfg.mcpServers && typeof cfg.mcpServers === 'object' ? cfg.mcpServers : {};
  cfg.mcpServers.ClaudeRPC = {
    command: process.execPath,
    args: [launcherDst],
  };
  const tmp = `${cfgPath}.tmp`;
  writeFileSync(tmp, JSON.stringify(cfg, null, 2) + '\n');
  renameSync(tmp, cfgPath);
  console.log(`Wired ClaudeRPC (update-proof) into: ${cfgPath}`);
}
