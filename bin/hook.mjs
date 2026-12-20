#!/usr/bin/env node
// Ultra-fast cross-platform Claude Code hook entrypoint (Windows/macOS/Linux).
import '../engine/safe-stdio.js';
import { runHookCli } from '../engine/hook.js';

runHookCli(process.argv[2] || 'unknown');
