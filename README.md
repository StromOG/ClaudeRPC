# ClaudeRPC

[![CI](https://github.com/StromOG/ClaudeRPC/actions/workflows/ci.yml/badge.svg)](https://github.com/StromOG/ClaudeRPC/actions/workflows/ci.yml)

Fully native, zero-daemon **Discord Rich Presence** plugin for **Claude Code** and **Claude Desktop**. Converted from [rar-file/claude-rpc](https://github.com/rar-file/claude-rpc) with zero runtime dependencies, zero Electron wrapper, zero standalone `.exe`, and zero login autostart.

## What's new in v3.1.0

- **All 16 Clawd GIF animations enabled out of the box** via GitHub Raw (`assets/animations/*.gif`) with automatic fallback to `cdn.qualit.ly`.
- **Live in-card Discord text animations enabled even over legacy configs** (`sparkle`, `braille`, `pulse`, `wave`, `blocks`, `orbit`, `terminal`, `dots`, `arrow`, `none`).
- **Update-proof version-agnostic launcher (`bin/launcher.mjs`)**: dynamically resolves the latest installed plugin version so Claude Code, Claude Desktop, and `ClaudeRPC` updates never break your config.
- **Direct transcript live fallback**: detects active project, model, and tokens even if a Claude Code update changes hook dispatch.
- **GitHub Actions CI**: tested across Node 18/20/22 on Windows and Ubuntu.

## Install

### Claude Code

```text
/plugin marketplace add StromOG/ClaudeRPC
/plugin install ClaudeRPC@ClaudeRPC
```

### Claude Desktop (start on open, stop on close)

Run once after cloning/installing the plugin:

```sh
node ~/.claude/plugins/marketplaces/ClaudeRPC/scripts/setup-desktop.mjs
```

This installs a tiny version-agnostic launcher into your user config dir (`%APPDATA%\claude-rpc\clauderpc-launcher.mjs` on Windows) and wires it into every installed Claude Desktop config automatically — no hardcoded version paths, zero maintenance on future updates.

## Animations (16 Clawd Pixel-Art GIFs)

| Category | File | Description |
| --- | --- | --- |
| Status | `clawd-working-building.gif` | Building with hard hat and hammer |
| Status | `clawd-working-typing.gif` | Typing intensely on laptop |
| Status | `clawd-thinking.gif` | Pondering with animated thought cloud |
| Status | `clawd-compacting.gif` | Squishing context blocks into a glowing cube |
| Status | `clawd-shipped.gif` | Jumping with green check, rocket, and confetti |
| Status | `clawd-notification.gif` | Bouncing for permission / input |
| Status | `clawd-coffee.gif` | Relaxing beside a steaming coffee mug (idle) |
| Status | `clawd-sleeping.gif` | Sleeping peacefully (stale) |
| Status | `clawd-error.gif` | Startled under a blinking red alert badge |
| Sub-status | `clawd-debugging.gif` | Hunting a pixel bug with magnifying glass |
| Sub-status | `clawd-reading.gif` | Reading a glowing book with flipping pages |
| Sub-status | `clawd-terminal.gif` | Driving a glowing green CRT terminal |
| Sub-status | `clawd-celebrating.gif` | Dancing with gold trophy and sparkles |
| Model | `clawd-opus.gif` | Gold crown with cosmic purple aura |
| Model | `clawd-sonnet.gif` | Cyan headphones with floating notes |
| Model | `clawd-haiku.gif` | Speed dash with cherry blossom petals |

## Themes & MCP Tools

- **7 built-in themes**: `default`, `cyber`, `cozy`, `minimal`, `nerd`, `stealth`, `flex`
- **17 native MCP tools**: `rpc_status`, `rpc_preview`, `rpc_set_theme`, `rpc_set_animation`, `rpc_list_animations`, `rpc_configure`, `rpc_set_custom_status`, `rpc_pause`, `rpc_resume`, `rpc_dashboard`, `rpc_scan`, `rpc_doctor`, `get_lifetime_stats`, `get_today`, `get_top_files`, `get_model_split`, `get_recap`
- **6 slash-command skills**: `/ClaudeRPC:status`, `/ClaudeRPC:config`, `/ClaudeRPC:animations`, `/ClaudeRPC:pause`, `/ClaudeRPC:stats`, `/ClaudeRPC:dashboard`

## Troubleshooting

- Card not visible on Discord? Check **Discord → User Settings → Activity Privacy → Share your detected activities with others** (must be ON).
- Check live status/logs: call `rpc_doctor` or inspect `%TEMP%\claude-rpc\daemon.log`.
- Regenerate all 12 new GIFs: `python scripts/generate-animations.py`.

## Testing

```sh
npm test
```

## License

MIT
