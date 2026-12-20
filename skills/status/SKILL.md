---
name: status
description: Show live Discord Rich Presence status, leader election, connection info, current theme/animation, and exact rendered card payload.
---

Call `rpc_status` and present a concise summary of:
- Discord IPC connection state & user (or bridge type)
- Multi-session leader state & active session count
- Active theme, text animation style, pause state, and `assetsBaseUrl`
- Exact rendered card (`details`, `state`, `largeImageText`, `largeImageKey`, buttons)
- Any error or legacy standalone exe warning (suggest `rpc_doctor` if disconnected)
