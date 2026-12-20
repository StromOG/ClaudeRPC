---
name: dashboard
description: Start or stop the built-in local web dashboard, settings UI, and Wrapped page inside the current Claude Code session.
---

Call `rpc_dashboard` with:
- `action: "start"` (optional `port`, `open: true`, `page: "/"` | `"/settings"` | `"/wrapped"`)
- `action: "stop"` to shut it down early (it also auto-stops when Claude Code closes)
- `action: "status"` to check if running

Report the local URL cleanly.
