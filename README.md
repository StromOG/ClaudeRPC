# ClaudeRPC

Fully native, zero-daemon **Discord Rich Presence** plugin for Claude Code and Claude Desktop. Converted from [rar-file/claude-rpc](https://github.com/rar-file/claude-rpc) with zero runtime dependencies, zero Electron wrapper, zero standalone `.exe`, and zero login autostart.

## How it works

1. **`.mcp.json`** starts `bin/rpc-mcp.mjs` automatically inside Claude Code's own lifecycle. When Claude Code exits, stdin closes, Discord presence clears immediately, and the process exits cleanly — zero orphan background daemons.
2. **`hooks/hooks.json`** wires all 12 cross-platform Node lifecycle hooks (`bin/hook.mjs`) on Windows, macOS, and Linux.
3. **Atomic leader election (`engine/leader.js`)**: open multiple Claude Code windows and only one elected leader owns the Discord IPC pipe while displaying `partySize` across all live sessions. Close the leader window and another session promotes automatically in ~1.5s.
4. **Reuses existing `claude-rpc` config & history**: reads `%APPDATA%\claude-rpc\config.json` (macOS: `~/Library/Application Support/claude-rpc/config.json`, Linux: `~/.config/claude-rpc/config.json`) and `~/.claude-rpc/aggregate.json`.

## Features added over upstream

- **7 built-in themes**: `default`, `cyber`, `cozy`, `minimal`, `nerd`, `stealth`, `flex`
- **10 live in-card Discord text animations** (works out of the box, zero hosting, rate-limit safe):
  `sparkle`, `braille`, `pulse`, `wave`, `blocks`, `orbit`, `terminal`, `dots`, `arrow`, `none`
- **16 Clawd pixel-art GIF animations** in `assets/animations/` (4 original + **12 brand new**):
  - Status: `clawd-shipped.gif`, `clawd-compacting.gif`, `clawd-thinking.gif`, `clawd-error.gif`, `clawd-coffee.gif`, `clawd-celebrating.gif`
  - Sub-status: `clawd-debugging.gif`, `clawd-reading.gif`, `clawd-terminal.gif`
  - Model: `clawd-opus.gif`, `clawd-sonnet.gif`, `clawd-haiku.gif`
  - Upstream: `clawd-working-building.gif`, `clawd-working-typing.gif`, `clawd-sleeping.gif`, `clawd-notification.gif`
- **Unicode progress bars**: `{goalBar}`, `{budgetBar}`, `{usageBar}`, `{weekUsageBar}`
- **Semantic sub-status detection**: `editing`, `reading`, `searching`, `terminal`, `debugging`, `subagent`, `mcp`, `error`
- **Temporary custom status override** (`rpc_set_custom_status` with optional expiry)
- **17 native MCP tools** + **6 slash-command skills** (`/ClaudeRPC:status`, `/ClaudeRPC:config`, `/ClaudeRPC:animations`, `/ClaudeRPC:pause`, `/ClaudeRPC:stats`, `/ClaudeRPC:dashboard`)
- **On-demand embedded web dashboard** (`rpc_dashboard` — serves `/`, `/settings`, `/wrapped` inside the session and auto-stops on exit)

## Install in Claude Code

```text
/plugin marketplace add StromOG/ClaudeRPC
/plugin install ClaudeRPC@ClaudeRPC
```

No `npm install` needed (zero runtime dependencies; requires Node 18+).

## Using the 12 new Clawd GIFs in Discord

Discord Rich Presence requires `https://` image URLs (or asset keys uploaded to your Discord Developer Portal app). By default the plugin uses the live `https://cdn.qualit.ly/clawd-*.gif` URLs so it works immediately with zero setup.

To activate all 12 new Clawd GIFs directly from this repo:
- Call `rpc_set_animation` with `gifPack: "clawd-extended"` and `assetsBaseUrl: "https://raw.githubusercontent.com/StromOG/ClaudeRPC/main/assets/animations"` (or your own static host / Discord app assets).

## Migrating off the standalone `claude-rpc.exe`

If you previously installed the standalone app, stop `claude-rpc.exe` and remove its `_claudeRpc` hooks from `~/.claude/settings.json` (plus the `HKCU\Software\Microsoft\Windows\CurrentVersion\Run\ClaudeRPC` entry) so the old daemon doesn't compete with the native plugin over Discord IPC.

## Regenerating animations

```sh
python scripts/generate-animations.py
```

## Testing

```sh
npm test
```
