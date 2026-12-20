---
name: stats
description: Show Claude Code lifetime stats, today's activity, top edited files, model split, or a standup-ready recap.
---

Use the appropriate MCP tool based on the user's request:
- `get_lifetime_stats` — all-time hours, sessions, streak, tokens, cost, top language
- `get_today` — today's active hours, prompts, tool calls, tokens, cost
- `get_top_files` — most-edited files all-time
- `get_model_split` — spend/token/turn split by model
- `get_recap` — standup recap for `today`, `yesterday`, `week`, or `YYYY-MM-DD`
- `rpc_scan` — refresh stats from transcripts if stale
