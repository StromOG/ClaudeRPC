---
name: animations
description: List, preview, and switch Discord text animations and the 16 bundled Clawd pixel-art GIF animations (12 new).
---

Call `rpc_list_animations` to display:
1. All 10 live in-card text animation styles (`sparkle`, `braille`, `pulse`, `wave`, `blocks`, `orbit`, `terminal`, `dots`, `arrow`, `none`) — these work natively in Discord right now with zero hosting.
2. All 4 GIF packs (`hosted`, `clawd-extended`, `clawd-cozy`, `clawd-hacker`) and the 16 bundled Clawd GIFs in `assets/animations/`.
3. If the user picks a style or pack, apply it with `rpc_set_animation` and preview with `rpc_preview`.
4. Note that Discord requires `https://` URLs or Discord Developer Portal asset keys for images: the `hosted` pack works immediately out of the box, and setting `assetsBaseUrl` unlocks all 12 new bundled Clawd GIFs.
