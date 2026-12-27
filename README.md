<div align="center">

<img src="./assets/banner.svg" alt="ClaudeRPC — Discord Rich Presence for Claude" width="100%" />

<br />

<p>
  <a href="https://github.com/StromOG/ClaudeRPC/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/StromOG/ClaudeRPC/ci.yml?branch=main&style=flat-square&label=CI&color=4ade80" alt="CI" /></a>
  <a href="https://github.com/StromOG/ClaudeRPC/releases/tag/v3.2.0"><img src="https://img.shields.io/badge/version-3.2.0-de886d?style=flat-square" alt="Version 3.2.0" /></a>
  <img src="https://img.shields.io/badge/node-%3E%3D18-339933?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node 18+" />
  <img src="https://img.shields.io/badge/dependencies-0-38bdf8?style=flat-square" alt="Zero Dependencies" />
  <img src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-a78bfa?style=flat-square" alt="Platforms" />
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-gray?style=flat-square" alt="MIT License" /></a>
</p>

<p>
  <strong>Shows what you're doing in Claude on your Discord profile.</strong><br />
  Starts when Claude opens. Clears when Claude closes. Nothing else runs in the background.
</p>

<p>
  <a href="#setup">Setup</a> •
  <a href="#animations">Animations</a> •
  <a href="#themes">Themes</a> •
  <a href="#commands">Commands</a> •
  <a href="#customize">Customize</a> •
  <a href="#troubleshooting">Troubleshooting</a>
</p>

</div>

---

## In Action

<table>
  <tr>
    <td align="center" width="25%">
      <img src="./assets/animations/clawd-working-building.gif" width="128" alt="Working" /><br />
      <b>Building</b><br />
      <sub>Active edits & tools</sub>
    </td>
    <td align="center" width="25%">
      <img src="./assets/animations/clawd-thinking.gif" width="128" alt="Thinking" /><br />
      <b>Thinking</b><br />
      <sub>Model reasoning</sub>
    </td>
    <td align="center" width="25%">
      <img src="./assets/animations/clawd-shipped.gif" width="128" alt="Shipped" /><br />
      <b>Shipped</b><br />
      <sub>Commits, pushes & PRs</sub>
    </td>
    <td align="center" width="25%">
      <img src="./assets/animations/clawd-coffee.gif" width="128" alt="Idle" /><br />
      <b>Idle</b><br />
      <sub>Waiting between prompts</sub>
    </td>
  </tr>
</table>

---

## Why This Exists

- **No separate app.** Runs straight inside Claude via MCP and lifecycle hooks.
- **No startup entry.** No `.exe`, no tray icon, no Windows Run key, no LaunchAgent.
- **No `npm install`.** Pure Node.js standard library (`0` dependencies).
- **Update-proof.** Uses a version-agnostic launcher so Claude Code and Claude Desktop updates don't break it.
- **Works with multiple windows.** Atomic leader election shares one Discord socket across all open Claude sessions and shows party size (`2 of 2`).

---

## Setup

Requires **Node.js 18+** and **Discord desktop** running locally.

### 1. Claude Code

Run these two commands inside Claude Code:

```text
/plugin marketplace add StromOG/ClaudeRPC
/plugin install ClaudeRPC@ClaudeRPC
```

Done. Open or restart a session and Discord updates automatically.

### 2. Claude Desktop (optional)

Claude Desktop only starts plugin MCP servers when a **Code** session is open. If you want your Discord card to appear the moment **Claude Desktop itself** opens (and clear the moment it closes), run this once:

```sh
node ~/.claude/plugins/marketplaces/ClaudeRPC/scripts/setup-desktop.mjs
```

On Windows PowerShell:

```powershell
node "$env:USERPROFILE\.claude\plugins\marketplaces\ClaudeRPC\scripts\setup-desktop.mjs"
```

This copies a tiny version-agnostic launcher to your config folder (`%APPDATA%\claude-rpc\clauderpc-launcher.mjs`) and wires it into your Claude Desktop config automatically. No version numbers are hardcoded, so future updates work without touching it again.

Restart Claude Desktop once after running it.

### 3. Discord Check

Make sure Discord is sharing activity:

> **Discord → User Settings → Activity Privacy → Share your detected activities with others → ON**

---

## Animations

All **16 Clawd pixel-art GIFs** ship inside `assets/animations/` and load out of the box from this repo. No hosting or image uploads needed.

### Status GIFs

<table>
  <tr>
    <td align="center" width="20%">
      <img src="./assets/animations/clawd-working-building.gif" width="96" alt="Working Building" /><br />
      <sub><code>working</code></sub>
    </td>
    <td align="center" width="20%">
      <img src="./assets/animations/clawd-working-typing.gif" width="96" alt="Working Typing" /><br />
      <sub><code>default model</code></sub>
    </td>
    <td align="center" width="20%">
      <img src="./assets/animations/clawd-thinking.gif" width="96" alt="Thinking" /><br />
      <sub><code>thinking</code></sub>
    </td>
    <td align="center" width="20%">
      <img src="./assets/animations/clawd-compacting.gif" width="96" alt="Compacting" /><br />
      <sub><code>compacting</code></sub>
    </td>
    <td align="center" width="20%">
      <img src="./assets/animations/clawd-shipped.gif" width="96" alt="Shipped" /><br />
      <sub><code>shipped</code></sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="./assets/animations/clawd-notification.gif" width="96" alt="Notification" /><br />
      <sub><code>notification</code></sub>
    </td>
    <td align="center">
      <img src="./assets/animations/clawd-coffee.gif" width="96" alt="Coffee Idle" /><br />
      <sub><code>idle</code></sub>
    </td>
    <td align="center">
      <img src="./assets/animations/clawd-sleeping.gif" width="96" alt="Sleeping" /><br />
      <sub><code>stale</code></sub>
    </td>
    <td align="center">
      <img src="./assets/animations/clawd-error.gif" width="96" alt="Error" /><br />
      <sub><code>error</code></sub>
    </td>
    <td align="center">
      <img src="./assets/animations/clawd-celebrating.gif" width="96" alt="Celebrating" /><br />
      <sub><code>subagent</code></sub>
    </td>
  </tr>
</table>

### Sub-status & Model GIFs

<table>
  <tr>
    <td align="center" width="16.6%">
      <img src="./assets/animations/clawd-debugging.gif" width="96" alt="Debugging" /><br />
      <sub><code>debugging</code></sub>
    </td>
    <td align="center" width="16.6%">
      <img src="./assets/animations/clawd-reading.gif" width="96" alt="Reading" /><br />
      <sub><code>reading</code></sub>
    </td>
    <td align="center" width="16.6%">
      <img src="./assets/animations/clawd-terminal.gif" width="96" alt="Terminal" /><br />
      <sub><code>terminal</code></sub>
    </td>
    <td align="center" width="16.6%">
      <img src="./assets/animations/clawd-opus.gif" width="96" alt="Opus" /><br />
      <sub><code>opus</code></sub>
    </td>
    <td align="center" width="16.6%">
      <img src="./assets/animations/clawd-sonnet.gif" width="96" alt="Sonnet" /><br />
      <sub><code>sonnet</code></sub>
    </td>
    <td align="center" width="16.6%">
      <img src="./assets/animations/clawd-haiku.gif" width="96" alt="Haiku" /><br />
      <sub><code>haiku</code></sub>
    </td>
  </tr>
</table>

### GIF Packs

Switch packs anytime with `rpc_set_animation`:

| Pack | What it uses |
| --- | --- |
| `clawd-extended` | All 16 GIFs mapped by status, sub-status, and model *(default)* |
| `clawd-model` | Prioritizes Opus (crown), Sonnet (headphones), Haiku (dash) |
| `clawd-cozy` | Reading, coffee idle, soft thinking, celebrating |
| `clawd-hacker` | CRT terminal, bug hunting, rocket ships |
| `hosted` | Legacy 4-GIF fallback mirror (`cdn.qualit.ly`) |

### Live Text Animations

Every card also animates a glyph safely under Discord's rate limit (`4` writes per `20s`):

| Style | Frames | Style | Frames |
| --- | --- | --- | --- |
| `sparkle` | `✦ ✧ ✶ ✷ ✸` | `orbit` | `◐ ◓ ◑ ◒` |
| `braille` | `⠋ ⠙ ⠹ ⠸ ⠼ ⠴ ⠦ ⠧ ⠇ ⠏` | `terminal` | `>_█` / `>_ ` |
| `pulse` | `○ ◔ ◑ ◕ ●` | `dots` | `· ·· ··· ····` |
| `wave` | `▁▂▃ ▂▃▄ ▃▄▅ ▄▅▆ ▅▆▇` | `arrow` | `▸▹▹ ▹▸▹ ▹▹▸` |
| `blocks` | `▱▱▱▱ ▰▱▱▱ ▰▰▱▱ ▰▰▰▱` | `none` | *(off)* |

---

## Themes

Pick one with `/ClaudeRPC:config` or `rpc_set_theme`:

| Theme | Look | Default Animation |
| --- | --- | --- |
| `default` | Clean status + live glyph + stats rotation | `sparkle` |
| `cyber` | `[▁▂▃] EXEC // project` terminal style | `wave` |
| `cozy` | Relaxed wording ("tinkering", "taking a breather") | `pulse` |
| `minimal` | Quiet status and project only | `dots` |
| `nerd` | Dense stats: branch, tokens, cost, cache %, churn | `braille` |
| `stealth` | Hides project, file, branch, and repo links | `orbit` |
| `flex` | Spotlights lifetime hours, streaks, and totals | `blocks` |

---

## Commands

### Slash Commands

| Command | What it does |
| --- | --- |
| `/ClaudeRPC:status` | Show Discord connection, leader status, active theme, and card preview |
| `/ClaudeRPC:config` | Change theme, app name, buttons, goals, budget, triggers, or custom status |
| `/ClaudeRPC:animations` | Browse and switch GIF packs and text animation styles |
| `/ClaudeRPC:pause` | Snooze presence for N minutes (or until resumed) |
| `/ClaudeRPC:stats` | Lifetime hours, today's activity, top files, model split, or standup recap |
| `/ClaudeRPC:dashboard` | Start/stop the built-in local web dashboard (`/`, `/settings`, `/wrapped`) |

### MCP Tools (17)

- **Presence:** `rpc_status`, `rpc_preview`, `rpc_set_theme`, `rpc_set_animation`, `rpc_list_animations`, `rpc_configure`, `rpc_set_custom_status`, `rpc_pause`, `rpc_resume`
- **Stats:** `get_lifetime_stats`, `get_today`, `get_top_files`, `get_model_split`, `get_recap`, `rpc_scan`
- **Tools:** `rpc_dashboard`, `rpc_doctor`

---

## Customize

Config lives in your OS app-data folder and survives plugin updates:

- **Windows:** `%APPDATA%\claude-rpc\config.json`
- **macOS:** `~/Library/Application Support/claude-rpc/config.json`
- **Linux:** `~/.config/claude-rpc/config.json`

Everything reloads live when saved — or just ask Claude to call `rpc_configure`.

```json
{
  "appName": "Claude Code",
  "theme": "cyber",
  "animationStyle": "wave",
  "assetsBaseUrl": "https://raw.githubusercontent.com/StromOG/ClaudeRPC/main/assets/animations",
  "showElapsed": true,
  "showPartySize": true,
  "errorFrameSec": 15,
  "shippedFrameSec": 60,
  "goals": { "dailyHours": 4, "dailyPrompts": 40, "weeklyHours": 20 },
  "budget": { "monthly": 50, "warnAtPct": 80 },
  "triggers": [
    { "match": "npm (run )?build", "details": "Building {project}", "state": "Bundling..." }
  ],
  "notify": { "enabled": true, "onNotification": true },
  "presence": {
    "githubButton": true,
    "buttons": [
      { "label": "Get ClaudeRPC", "url": "https://github.com/StromOG/ClaudeRPC" }
    ]
  }
}
```

### Progress Bars & Template Variables

Available in any custom template: `{animFrame}`, `{project}`, `{modelPretty}`, `{subStatusLabel}`, `{currentFilePretty}`, `{toolElapsed}`, `{tokensLabel}`, `{todayHours}`, `{todayCostFmt}`, `{allHours}`, `{allTokensFmt}`, `{allCostFmt}`, `{allCachePctLabel}`, `{streakLabel}`, `{gitBranch}`, `{lastCommit}`, `{justShippedLabel}`, `{errorSummary}`, `{goalBar}`, `{budgetBar}`, `{usageBar}`, `{weekUsageBar}`.

### Pin a Custom Status

Ask Claude:
> "Set my ClaudeRPC status to `Shipping v2.0` with state `almost done` for 30 minutes."

Or clear it anytime with `rpc_set_custom_status` (`clear: true`).

### Regenerate GIFs

Edit `scripts/generate-animations.py` (Python 3 + Pillow) and run:

```sh
python scripts/generate-animations.py
```

Want your own hosted copy? Push your GIFs anywhere over HTTPS and set `assetsBaseUrl`, or upload them under matching names in your Discord Developer Portal app.

---

## Updating

```text
/plugin marketplace update ClaudeRPC
/plugin update ClaudeRPC@ClaudeRPC
```

Because `clauderpc-launcher.mjs` picks the newest installed version dynamically, you don't need to re-run `setup-desktop.mjs` after updates.

---

## Troubleshooting

**Nothing shows up in Discord**
1. Open **Discord → User Settings → Activity Privacy** and enable **Share your detected activities with others**.
2. Ask Claude to run `rpc_doctor` — check `connected: true`, `clientIdValid: true`, and `discordIpcCandidates`.
3. Check the log at `%TEMP%\claude-rpc\daemon.log` (POSIX: `/tmp/claude-rpc/daemon.log`).

**I used the old standalone `claude-rpc` app before**
Stop `claude-rpc.exe`, remove its old `_claudeRpc` hooks from `~/.claude/settings.json`, and remove the `ClaudeRPC` entry from `HKCU\Software\Microsoft\Windows\CurrentVersion\Run` so two clients don't fight over Discord IPC.

**Tests**

```sh
npm test
```

## Uninstall

1. Inside Claude Code: `/plugin uninstall ClaudeRPC@ClaudeRPC`
2. If you ran `setup-desktop.mjs`, remove `"ClaudeRPC"` from `mcpServers` in your `claude_desktop_config.json`.

---

<div align="center">
  <sub>Built on top of <a href="https://github.com/rar-file/claude-rpc">rar-file/claude-rpc</a> · <a href="./LICENSE">MIT License</a></sub>
</div>
