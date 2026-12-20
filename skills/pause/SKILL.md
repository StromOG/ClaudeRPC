---
name: pause
description: Snooze or resume Discord Rich Presence cleanly without disabling the plugin.
---

If the user wants to pause/snooze presence, call `rpc_pause` with the requested duration in minutes (default 60; `0` pauses until manually resumed).
If the user wants to resume, call `rpc_resume`.
Confirm the resulting state.
