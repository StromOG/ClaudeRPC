---
name: config
description: Customize Claude Code Discord Rich Presence — switch themes, app name, buttons, goals, monthly budget, privacy, triggers, or custom status override.
---

Help the user customize `claude-rpc-native` using the MCP tools:
- `rpc_set_theme` — presets: `default`, `cyber`, `cozy`, `minimal`, `nerd`, `stealth`, `flex`
- `rpc_configure` — patch any setting (`appName`, `clientId`, `activityType`, `buttons`, `goals`, `budget`, `webhook`, `notify`, `triggers`, `showElapsed`, `showPartySize`, `hideWhenStale`, `githubButton`, `updateIntervalMs`, `rotationIntervalMs`, `errorFrameSec`, `shippedFrameSec`)
- `rpc_set_custom_status` — temporarily pin custom text (with optional `durationMin`) or pass `clear: true`
- `rpc_preview` — preview changes before saving

After making a change, show the updated card from `rpc_preview` or `rpc_status`.
