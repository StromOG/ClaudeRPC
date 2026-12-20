// Lightweight atomic leader election across concurrent Claude Code sessions.
//
// Because this plugin runs inside each Claude Code session's own MCP process
// (zero standalone daemon!), opening N sessions launches N plugin instances.
// Only the single elected leader opens the Discord IPC pipe and writes
// SET_ACTIVITY — aggregating ALL active sessions' state-<sid>.json files and
// setting partySize = liveCount. When the leader window exits, it releases
// the lock immediately and a surviving session takes over within ~1.5s.

import { readFileSync, writeFileSync, openSync, closeSync, unlinkSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { STATE_DIR } from './paths.js';
import { renameSyncRetry } from './atomic-rename.js';

export const LEADER_PATH = join(STATE_DIR, 'native-leader.json');
export const LEADER_STALE_MS = 8_000;

function pidAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  if (pid === process.pid) return true;
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return e?.code === 'EPERM';
  }
}

export function readLeader(path = LEADER_PATH) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return null;
  }
}

function writeLeaderAtomic(info, path = LEADER_PATH) {
  mkdirSync(STATE_DIR, { recursive: true });
  const tmp = `${path}.${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify(info));
  renameSyncRetry(tmp, path);
}

export class LeaderElector {
  constructor({ pid = process.pid, sessionId = null, path = LEADER_PATH, staleMs = LEADER_STALE_MS } = {}) {
    this.pid = pid;
    this.sessionId = sessionId;
    this.path = path;
    this.staleMs = staleMs;
    this.isLeader = false;
  }

  tryAcquire(now = Date.now()) {
    if (!existsSync(STATE_DIR)) mkdirSync(STATE_DIR, { recursive: true });
    const record = { pid: this.pid, sessionId: this.sessionId, beatAt: now };

    if (this.isLeader) {
      const cur = readLeader(this.path);
      if (!cur || cur.pid === this.pid) {
        try { writeLeaderAtomic(record, this.path); } catch { /* best-effort */ }
        return true;
      }
      // Someone reclaimed while we stalled — check if they're actually alive
      if (pidAlive(cur.pid) && now - (cur.beatAt || 0) < this.staleMs) {
        this.isLeader = false;
        return false;
      }
    }

    // Attempt exclusive creation first (race-free cold start)
    try {
      const fd = openSync(this.path, 'wx');
      try { writeFileSync(fd, JSON.stringify(record)); } finally { closeSync(fd); }
      this.isLeader = true;
      return true;
    } catch (e) {
      if (e?.code !== 'EEXIST') return false;
    }

    // Existing claim — verify liveness + freshness
    const cur = readLeader(this.path);
    if (cur && cur.pid === this.pid) {
      try { writeLeaderAtomic(record, this.path); } catch { /* best-effort */ }
      this.isLeader = true;
      return true;
    }
    const stale = !cur || !pidAlive(cur.pid) || (now - (cur.beatAt || 0) >= this.staleMs);
    if (!stale) {
      this.isLeader = false;
      return false;
    }

    // Reclaim stale lock
    try { unlinkSync(this.path); } catch { /* someone beat us */ }
    try {
      const fd = openSync(this.path, 'wx');
      try { writeFileSync(fd, JSON.stringify(record)); } finally { closeSync(fd); }
      this.isLeader = true;
      return true;
    } catch {
      this.isLeader = false;
      return false;
    }
  }

  heartbeat(now = Date.now()) {
    if (!this.isLeader) return this.tryAcquire(now);
    const cur = readLeader(this.path);
    if (cur && cur.pid !== this.pid && pidAlive(cur.pid) && now - (cur.beatAt || 0) < this.staleMs) {
      this.isLeader = false;
      return false;
    }
    try { writeLeaderAtomic({ pid: this.pid, sessionId: this.sessionId, beatAt: now }, this.path); } catch { /* best-effort */ }
    return true;
  }

  release() {
    if (!this.isLeader) return;
    this.isLeader = false;
    try {
      const cur = readLeader(this.path);
      if (!cur || cur.pid === this.pid) unlinkSync(this.path);
    } catch { /* already gone */ }
  }
}
