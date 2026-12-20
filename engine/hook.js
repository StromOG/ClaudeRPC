#!/usr/bin/env node
// Native daemon-free hook handler for ClaudeRPC.
// Writes per-session state-<sessionId>.json atomically so the in-session
// MCP server renders live Discord Rich Presence with zero background daemon.
import './safe-stdio.js';
import { createRequire } from 'node:module';
import { dirname } from 'node:path';
import { updateState, resetState, pushUnique, shortFile } from './state.js';
import { detectLastCommitSubject, detectGitBranch } from './git.js';
import { EVENTS_LOG_PATH } from './paths.js';
import { classifyShip } from './ships.js';

const fs = createRequire(import.meta.url)('node:fs');
const { readFileSync, appendFileSync, existsSync, mkdirSync, statSync, renameSync } = fs;

const EVENTS_LOG_ROTATE_BYTES = 5 * 1024 * 1024;

function appendEvent(entry) {
  try {
    mkdirSync(dirname(EVENTS_LOG_PATH), { recursive: true });
    if (existsSync(EVENTS_LOG_PATH) && statSync(EVENTS_LOG_PATH).size > EVENTS_LOG_ROTATE_BYTES) {
      renameSync(EVENTS_LOG_PATH, EVENTS_LOG_PATH + '.1');
    }
    appendFileSync(EVENTS_LOG_PATH, JSON.stringify(entry) + '\n');
  } catch { /* best-effort */ }
}

function parseInput() {
  try { return JSON.parse(readFileSync(0, 'utf8')); } catch { return {}; }
}

// Classify active tool calls into semantic sub-statuses for richer Discord
// templates and per-action Clawd animations.
export function classifySubStatus(toolName, toolInput = {}) {
  const name = String(toolName || '');
  if (!name) return null;
  if (name === 'Bash') {
    const cmd = String(toolInput.command || '');
    if (/\b(pytest|jest|vitest|mocha|cargo\s+test|go\s+test|npm\s+(run\s+)?test|pnpm\s+test|yarn\s+test|unittest|rspec|phpunit|gdb|lldb|pdb|x64dbg|windbg|debug)\b/i.test(cmd)) {
      return 'debugging';
    }
    return 'terminal';
  }
  if (name === 'Write' || name === 'Edit' || name === 'MultiEdit' || name === 'NotebookEdit') return 'editing';
  if (name === 'Read') return 'reading';
  if (name === 'Grep' || name === 'Glob' || name === 'WebSearch' || name === 'ToolSearch') return 'searching';
  if (name === 'WebFetch') return 'reading';
  if (name === 'Agent' || name === 'Task') return 'subagent';
  if (name.startsWith('mcp__')) return 'mcp';
  return 'editing';
}

export function processHookEvent(event, input = {}, now = Date.now()) {
  const sid = input.session_id || input.sessionId || null;
  const update = (fn) => updateState((s) => {
    const stale = now < (s.lastEventAt || 0);
    if (!stale) s.lastEventAt = now;
    return fn(s, stale);
  }, sid);
  const reset = (seed) => resetState({ lastEventAt: now, ...seed }, sid);

  function setActivity(patch) {
    update((s) => {
      Object.assign(s, patch);
      s.lastActivity = now;
      s.claudeClosed = false;
      if (!s.sessionStart) s.sessionStart = now;
      return s;
    });
  }

  switch (event) {
    case 'SessionStart': {
      if (input.source === 'compact') {
        update((s) => {
          delete s.compactStartedAt;
          delete s.compactTrigger;
          s.status = 'working';
          s.lastActivity = now;
          s.claudeClosed = false;
          if (!s.sessionStart) s.sessionStart = now;
          return s;
        });
        break;
      }
      reset({
        cwd: input.cwd || process.cwd(),
        model: input.model?.id || input.model || 'claude',
        status: 'idle',
        subStatus: null,
        lastErrorAt: null,
        lastErrorSummary: null,
      });
      break;
    }
    case 'UserPromptSubmit': {
      update((s) => {
        s.messages += 1;
        s.lastUserPrompt = now;
        s.lastActivity = now;
        s.status = 'thinking';
        s.subStatus = null;
        s.claudeClosed = false;
        if (!s.sessionStart) s.sessionStart = now;
        if (input.cwd) s.cwd = input.cwd;
        return s;
      });
      break;
    }
    case 'PreToolUse': {
      const toolName = input.tool_name || input.toolName || 'tool';
      const toolInput = input.tool_input || input.toolInput || {};
      const file = toolInput.file_path || toolInput.path || toolInput.notebook_path || null;
      const subStatus = classifySubStatus(toolName, toolInput);
      update((s, stale) => {
        s.tools += 1;
        s.toolBreakdown[toolName] = (s.toolBreakdown[toolName] || 0) + 1;
        if (!s.sessionStart) s.sessionStart = now;
        if (!stale) {
          s.currentTool = toolName;
          s.currentFile = shortFile(file);
          s.subStatus = subStatus;
          s.toolStartedAt = now;
          s.status = 'working';
          s.lastActivity = now;
          s.claudeClosed = false;
          if (toolName === 'Bash' && toolInput.command) {
            s.lastBashCommand = String(toolInput.command).slice(0, 500);
            s.lastBashAt = now;
          }
        }
        if (file && (toolName === 'Read' || toolName === 'NotebookEdit')) {
          s.filesOpened = pushUnique(s.filesOpened, file);
          if (toolName === 'Read') s.filesRead = pushUnique(s.filesRead, file);
        }
        return s;
      });
      break;
    }
    case 'PostToolUse':
    case 'PostToolUseFailure': {
      const failed = event === 'PostToolUseFailure';
      const toolName = input.tool_name || input.toolName || '';
      const toolInput = input.tool_input || input.toolInput || {};
      const file = toolInput.file_path || toolInput.path || toolInput.notebook_path || null;
      let shipKind = null;
      let shipSubject = null;
      let shipBranch = null;
      if (toolName === 'Bash' && !failed) {
        shipKind = classifyShip(toolInput.command);
        if (shipKind) {
          const shipCwd = input.cwd || process.cwd();
          shipBranch = detectGitBranch(shipCwd) || null;
          if (shipKind === 'commit' || shipKind === 'push') {
            shipSubject = detectLastCommitSubject(shipCwd) || null;
          }
        }
      }
      update((s, stale) => {
        if (!stale) {
          s.currentTool = null;
          s.toolStartedAt = null;
          s.subStatus = failed ? 'error' : null;
          s.lastActivity = now;
          s.claudeClosed = false;
          if (failed) {
            s.lastErrorAt = now;
            s.lastErrorSummary = toolName ? `${toolName} failed` : 'Tool failed';
            s.errors = (s.errors || 0) + 1;
          }
        }
        if (!s.sessionStart) s.sessionStart = now;
        if (file && (toolName === 'Write' || toolName === 'Edit' || toolName === 'NotebookEdit')) {
          s.filesEdited = pushUnique(s.filesEdited, file);
          s.filesOpened = pushUnique(s.filesOpened, file);
        }
        if (shipKind) {
          s.justShipped = now;
          s.justShippedKind = shipKind;
          s.justShippedSubject = shipSubject;
          s.justShippedBranch = shipBranch;
        }
        return s;
      });
      break;
    }
    case 'Notification': {
      update((s) => {
        s.status = 'notification';
        s.subStatus = null;
        s.lastNotification = now;
        s.lastActivity = now;
        s.claudeClosed = false;
        s.currentTool = null;
        s.currentFile = null;
        if (!s.sessionStart) s.sessionStart = now;
        return s;
      });
      appendEvent({ type: 'notification', ts: now, cwd: input.cwd || null });
      break;
    }
    case 'PreCompact': {
      update((s) => {
        s.status = 'compacting';
        s.subStatus = null;
        s.compactStartedAt = now;
        s.compactTrigger = input.trigger || input.matcher || null;
        s.currentTool = null;
        s.currentFile = null;
        s.lastActivity = now;
        s.claudeClosed = false;
        if (!s.sessionStart) s.sessionStart = now;
        return s;
      });
      appendEvent({ type: 'precompact', ts: now, trigger: input.trigger || input.matcher || null, cwd: input.cwd || null });
      break;
    }
    case 'PostCompact': {
      update((s) => {
        const manual = (input.trigger || s.compactTrigger) === 'manual';
        delete s.compactStartedAt;
        delete s.compactTrigger;
        s.status = manual ? 'idle' : 'working';
        s.subStatus = null;
        s.lastActivity = now;
        s.claudeClosed = false;
        if (!s.sessionStart) s.sessionStart = now;
        return s;
      });
      break;
    }
    case 'SessionEnd': {
      update((s) => {
        s.status = 'stale';
        s.subStatus = null;
        s.claudeClosed = true;
        s.currentTool = null;
        s.currentFile = null;
        s.lastActivity = now;
        return s;
      });
      break;
    }
    case 'SubagentStop': {
      setActivity({ subStatus: null });
      break;
    }
    case 'StopFailure': {
      update((s) => {
        s.status = 'idle';
        s.subStatus = 'error';
        s.currentTool = null;
        s.currentFile = null;
        s.lastErrorAt = now;
        s.lastErrorSummary = 'Turn error';
        s.errors = (s.errors || 0) + 1;
        s.lastActivity = now;
        s.claudeClosed = false;
        if (!s.sessionStart) s.sessionStart = now;
        return s;
      });
      break;
    }
    case 'Stop':
    default: {
      setActivity({ status: 'idle', subStatus: null, currentTool: null, currentFile: null });
    }
  }
}

export function runHookCli(event) {
  try {
    processHookEvent(event, parseInput(), Math.round(Date.now() - process.uptime() * 1000));
  } catch { /* presence is best-effort */ }
  finally {
    try { process.stdout.write(JSON.stringify({ continue: true })); } catch { /* closed */ }
  }
}

const argv1 = (process.argv[1] || '').replace(/\\/g, '/').toLowerCase();
if (argv1.endsWith('/engine/hook.js') || argv1.endsWith('/src/hook.js')) {
  runHookCli(process.argv[2] || 'unknown');
}
