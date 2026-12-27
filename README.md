<div align="center">

<img src="./assets/banner.svg" alt="ClaudeRPC — Discord Rich Presence inside Claude" width="100%" />

<br /><br />

<p>
  <a href="https://github.com/StromOG/ClaudeRPC/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/StromOG/ClaudeRPC/ci.yml?branch=main&style=flat-square&label=build&color=4ade80" alt="CI" /></a>&nbsp;
  <a href="https://github.com/StromOG/ClaudeRPC/releases/tag/v3.3.0"><img src="https://img.shields.io/badge/release-v3.3.0-de886d?style=flat-square" alt="v3.3.0" /></a>&nbsp;
  <img src="https://img.shields.io/badge/node-%3E%3D18-22c55e?style=flat-square" alt="Node 18+" />&nbsp;
  <img src="https://img.shields.io/badge/deps-0-38bdf8?style=flat-square" alt="Zero Dependencies" />&nbsp;
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-52525b?style=flat-square" alt="MIT" /></a>
</p>

<br />

<p>
  <a href="#setup">Setup</a>&nbsp;&nbsp;&nbsp;·&nbsp;&nbsp;&nbsp;
  <a href="#animations">Animations</a>&nbsp;&nbsp;&nbsp;·&nbsp;&nbsp;&nbsp;
  <a href="#auto-update">Auto-Update</a>&nbsp;&nbsp;&nbsp;·&nbsp;&nbsp;&nbsp;
  <a href="#themes">Themes</a>&nbsp;&nbsp;&nbsp;·&nbsp;&nbsp;&nbsp;
  <a href="#commands">Commands</a>&nbsp;&nbsp;&nbsp;·&nbsp;&nbsp;&nbsp;
  <a href="#customize">Customize</a>
</p>

</div>

<br /><br />

---

<br />

## Setup

Requires **Node.js 18+** and **Discord desktop**.

<br />

<table>
  <tr>
    <th width="50%" align="left">Claude Code</th>
    <th width="50%" align="left">Claude Desktop</th>
  </tr>
  <tr>
    <td valign="top">
      <br />
      Run both commands inside Claude Code:
      <br /><br />
      <pre>/plugin marketplace add StromOG/ClaudeRPC
/plugin install ClaudeRPC@ClaudeRPC</pre>
      Open a session. Presence appears automatically.
      <br /><br />
    </td>
    <td valign="top">
      <br />
      Run once after installing the plugin:
      <br /><br />
      <pre>node ~/.claude/plugins/marketplaces/ClaudeRPC/scripts/setup-desktop.mjs</pre>
      Starts when Claude Desktop opens. Clears when it closes.
      <br /><br />
    </td>
  </tr>
</table>

<p>
  <sub><b>Windows PowerShell:</b> <code>node "$env:USERPROFILE\.claude\plugins\marketplaces\ClaudeRPC\scripts\setup-desktop.mjs"</code></sub>
</p>

<p>
  <sub><b>Discord setting:</b> User Settings → Activity Privacy → enable <i>Share your detected activities with others</i>.</sub>
</p>

<br /><br />

---

<br />

## Animations

All **16 pixel-art Clawd GIFs** are optimized (`512×512`, uniform frame timing, `loop=0`, full-frame disposal) for smooth playback through Discord's media proxy. No separate hosting or manual upload required.

<br />

<div align="center">

<table>
  <tr>
    <td align="center" width="25%">
      <br />
      <img src="./assets/animations/clawd-working-building.gif" width="112" height="112" alt="working" /><br /><br />
      <b>Building</b><br />
      <sub><code>working</code></sub><br /><br />
    </td>
    <td align="center" width="25%">
      <br />
      <img src="./assets/animations/clawd-working-typing.gif" width="112" height="112" alt="typing" /><br /><br />
      <b>Typing</b><br />
      <sub><code>default model</code></sub><br /><br />
    </td>
    <td align="center" width="25%">
      <br />
      <img src="./assets/animations/clawd-thinking.gif" width="112" height="112" alt="thinking" /><br /><br />
      <b>Thinking</b><br />
      <sub><code>thinking</code></sub><br /><br />
    </td>
    <td align="center" width="25%">
      <br />
      <img src="./assets/animations/clawd-compacting.gif" width="112" height="112" alt="compacting" /><br /><br />
      <b>Compacting</b><br />
      <sub><code>compacting</code></sub><br /><br />
    </td>
  </tr>
  <tr>
    <td align="center">
      <br />
      <img src="./assets/animations/clawd-shipped.gif" width="112" height="112" alt="shipped" /><br /><br />
      <b>Shipped</b><br />
      <sub><code>commit / push / PR</code></sub><br /><br />
    </td>
    <td align="center">
      <br />
      <img src="./assets/animations/clawd-notification.gif" width="112" height="112" alt="notification" /><br /><br />
      <b>Waiting</b><br />
      <sub><code>notification</code></sub><br /><br />
    </td>
    <td align="center">
      <br />
      <img src="./assets/animations/clawd-coffee.gif" width="112" height="112" alt="idle" /><br /><br />
      <b>Coffee Break</b><br />
      <sub><code>idle</code></sub><br /><br />
    </td>
    <td align="center">
      <br />
      <img src="./assets/animations/clawd-sleeping.gif" width="112" height="112" alt="stale" /><br /><br />
      <b>Sleeping</b><br />
      <sub><code>stale</code></sub><br /><br />
    </td>
  </tr>
  <tr>
    <td align="center">
      <br />
      <img src="./assets/animations/clawd-debugging.gif" width="112" height="112" alt="debugging" /><br /><br />
      <b>Debugging</b><br />
      <sub><code>tests / bugs</code></sub><br /><br />
    </td>
    <td align="center">
      <br />
      <img src="./assets/animations/clawd-reading.gif" width="112" height="112" alt="reading" /><br /><br />
      <b>Reading</b><br />
      <sub><code>read / fetch</code></sub><br /><br />
    </td>
    <td align="center">
      <br />
      <img src="./assets/animations/clawd-terminal.gif" width="112" height="112" alt="terminal" /><br /><br />
      <b>Terminal</b><br />
      <sub><code>bash</code></sub><br /><br />
    </td>
    <td align="center">
      <br />
      <img src="./assets/animations/clawd-celebrating.gif" width="112" height="112" alt="subagent" /><br /><br />
      <b>Celebrating</b><br />
      <sub><code>subagent / milestone</code></sub><br /><br />
    </td>
  </tr>
  <tr>
    <td align="center">
      <br />
      <img src="./assets/animations/clawd-opus.gif" width="112" height="112" alt="opus" /><br /><br />
      <b>Opus</b><br />
      <sub><code>model</code></sub><br /><br />
    </td>
    <td align="center">
      <br />
      <img src="./assets/animations/clawd-sonnet.gif" width="112" height="112" alt="sonnet" /><br /><br />
      <b>Sonnet</b><br />
      <sub><code>model</code></sub><br /><br />
    </td>
    <td align="center">
      <br />
      <img src="./assets/animations/clawd-haiku.gif" width="112" height="112" alt="haiku" /><br /><br />
      <b>Haiku</b><br />
      <sub><code>model</code></sub><br /><br />
    </td>
    <td align="center">
      <br />
      <img src="./assets/animations/clawd-error.gif" width="112" height="112" alt="error" /><br /><br />
      <b>Error</b><br />
      <sub><code>tool failure</code></sub><br /><br />
    </td>
  </tr>
</table>

</div>

<br />

### GIF Packs & Live Text Glyphs

<table>
  <tr>
    <th width="50%" align="left">GIF Packs</th>
    <th width="50%" align="left">Text Animations (5s safe tick)</th>
  </tr>
  <tr>
    <td valign="top">
      <br />
      <code>clawd-extended</code> — all 16 GIFs <i>(default)</i><br /><br />
      <code>clawd-model</code> — Opus / Sonnet / Haiku focus<br /><br />
      <code>clawd-cozy</code> — coffee, reading, celebrating<br /><br />
      <code>clawd-hacker</code> — terminal, debugging, rockets<br /><br />
      <code>hosted</code> — 4-GIF fallback mirror
      <br /><br />
    </td>
    <td valign="top">
      <br />
      <code>sparkle</code> &nbsp; <code>✦ ✧ ✶ ✷ ✸</code><br /><br />
      <code>braille</code> &nbsp; <code>⠋ ⠙ ⠹ ⠸ ⠼ ⠴ ⠦ ⠧</code><br /><br />
      <code>pulse</code> &nbsp;&nbsp;&nbsp; <code>○ ◔ ◑ ◕ ●</code><br /><br />
      <code>wave</code> &nbsp;&nbsp;&nbsp;&nbsp; <code>▁▂▃ ▂▃▄ ▃▄▅ ▄▅▆ ▅▆▇</code><br /><br />
      <code>blocks</code> &nbsp;&nbsp; <code>▱▱▱▱ ▰▱▱▱ ▰▰▱▱ ▰▰▰▱</code>
      <br /><br />
    </td>
  </tr>
</table>

<sub>While idle, <code>gifShowcase: true</code> cycles the GIFs across rotation frames so the card stays lively. Also available: <code>orbit</code>, <code>terminal</code>, <code>dots</code>, <code>arrow</code>, and <code>none</code>.</sub>

<br /><br />

---

<br />

## Auto-Update

ClaudeRPC keeps itself up to date silently without breaking your active session or touching your config.

<br />

<table>
  <tr>
    <td width="33%" valign="top">
      <br />
      <b>1. Silent Check</b><br /><br />
      <sub>Checks <code>StromOG/ClaudeRPC</code> 25 seconds after launch, then once every 6 hours. Uses GitHub Releases with a raw manifest fallback if rate-limited.</sub>
      <br /><br />
    </td>
    <td width="33%" valign="top">
      <br />
      <b>2. Safe Staging</b><br /><br />
      <sub>Downloads the update to a temporary folder, verifies <code>plugin.json</code>, <code>bin/rpc-mcp.mjs</code>, and <code>engine/discord-ipc.js</code>, then promotes it alongside the old version for rollback.</sub>
      <br /><br />
    </td>
    <td width="33%" valign="top">
      <br />
      <b>3. Clean Switch</b><br /><br />
      <sub>Your current session keeps running untouched. On the next Claude launch, the versionless launcher (<code>clauderpc-launcher.mjs</code>) starts the new version automatically.</sub>
      <br /><br />
    </td>
  </tr>
</table>

<br />

- Check or apply manually anytime with `rpc_update` (`action: "status" | "check" | "apply"`).
- Turn off automatic updates with `"autoUpdate": false` in `config.json` or env `CLAUDE_RPC_NO_AUTOUPDATE=1`.
- Your config, stats, streaks, and custom templates are never overwritten.

<br /><br />

---

<br />

## Themes

| Theme | Style | Glyph |
| :--- | :--- | :--- |
| `default` | Clean live status, stats rotation, GIF showcase | `sparkle` |
| `cyber` | Bracketed operator format (`EXEC // project`) | `wave` |
| `cozy` | Relaxed phrasing (`tinkering`, `taking a breather`) | `pulse` |
| `minimal` | Quiet status and project only | `dots` |
| `nerd` | Dense metrics: branch, tokens, cost, cache %, churn | `braille` |
| `stealth` | Hides project, file, branch, and repo links | `orbit` |
| `flex` | Spotlights lifetime hours, streaks, and totals | `blocks` |

<br /><br />

---

<br />

## Commands

<table>
  <tr>
    <th width="50%" align="left">Slash Commands</th>
    <th width="50%" align="left">MCP Tools (18)</th>
  </tr>
  <tr>
    <td valign="top">
      <br />
      <code>/ClaudeRPC:status</code> — live card & connection<br /><br />
      <code>/ClaudeRPC:config</code> — themes, buttons, goals<br /><br />
      <code>/ClaudeRPC:animations</code> — GIF packs & glyphs<br /><br />
      <code>/ClaudeRPC:pause</code> — snooze or resume<br /><br />
      <code>/ClaudeRPC:stats</code> — usage & standup recap<br /><br />
      <code>/ClaudeRPC:dashboard</code> — local web UI
      <br /><br />
    </td>
    <td valign="top">
      <br />
      <b>Presence</b><br />
      <sub><code>rpc_status</code> · <code>rpc_preview</code> · <code>rpc_set_theme</code> · <code>rpc_set_animation</code> · <code>rpc_list_animations</code> · <code>rpc_configure</code> · <code>rpc_set_custom_status</code> · <code>rpc_pause</code> · <code>rpc_resume</code></sub><br /><br />
      <b>Stats</b><br />
      <sub><code>get_lifetime_stats</code> · <code>get_today</code> · <code>get_top_files</code> · <code>get_model_split</code> · <code>get_recap</code> · <code>rpc_scan</code></sub><br /><br />
      <b>System</b><br />
      <sub><code>rpc_update</code> · <code>rpc_dashboard</code> · <code>rpc_doctor</code></sub>
      <br /><br />
    </td>
  </tr>
</table>

<br /><br />

---

<br />

## Customize

Config lives outside the plugin folder so updates never wipe it:

| OS | Path |
| :--- | :--- |
| Windows | `%APPDATA%\claude-rpc\config.json` |
| macOS | `~/Library/Application Support/claude-rpc/config.json` |
| Linux | `~/.config/claude-rpc/config.json` |

<br />

```json
{
  "appName": "Claude Code",
  "theme": "default",
  "animationStyle": "sparkle",
  "gifShowcase": true,
  "updateIntervalMs": 5000,
  "rotationIntervalMs": 10000,
  "autoUpdate": true,
  "update": { "auto": true, "checkIntervalHours": 6 },
  "goals": { "dailyHours": 4, "dailyPrompts": 40, "weeklyHours": 20 },
  "budget": { "monthly": 50, "warnAtPct": 80 },
  "triggers": [
    { "match": "npm (run )?build", "details": "Building {project}", "state": "Bundling..." }
  ]
}
```

<br />

**Template variables:** `{animFrame}`, `{project}`, `{modelPretty}`, `{subStatusLabel}`, `{currentFilePretty}`, `{toolElapsed}`, `{tokensLabel}`, `{todayHours}`, `{todayCostFmt}`, `{allHours}`, `{allTokensFmt}`, `{allCostFmt}`, `{allCachePctLabel}`, `{streakLabel}`, `{gitBranch}`, `{lastCommit}`, `{justShippedLabel}`, `{errorSummary}`, `{goalBar}`, `{budgetBar}`, `{usageBar}`, `{weekUsageBar}`.

<br /><br />

---

<br />

## Troubleshooting

<details>
<summary><b>Nothing appears on Discord</b></summary>
<br />
1. Enable <b>Discord → User Settings → Activity Privacy → Share your detected activities with others</b>.<br />
2. Run <code>rpc_doctor</code> inside Claude and verify <code>connected: true</code> and <code>clientIdValid: true</code>.<br />
3. Check the log at <code>%TEMP%\claude-rpc\daemon.log</code> (macOS/Linux: <code>/tmp/claude-rpc/daemon.log</code>).
</details>

<details>
<summary><b>I previously ran the standalone claude-rpc app</b></summary>
<br />
Stop <code>claude-rpc.exe</code>, delete its old <code>_claudeRpc</code> hooks from <code>~/.claude/settings.json</code>, and remove the <code>ClaudeRPC</code> entry from <code>HKCU\Software\Microsoft\Windows\CurrentVersion\Run</code> so only this plugin writes to Discord.
</details>

<details>
<summary><b>Regenerate GIFs or run tests</b></summary>
<br />
<pre>python scripts/generate-animations.py
npm test</pre>
</details>

<details>
<summary><b>Uninstall</b></summary>
<br />
1. Run <code>/plugin uninstall ClaudeRPC@ClaudeRPC</code> inside Claude Code.<br />
2. If you ran <code>setup-desktop.mjs</code>, remove the <code>"ClaudeRPC"</code> entry from <code>mcpServers</code> in your <code>claude_desktop_config.json</code>.
</details>

<br /><br />

---

<br />

<div align="center">
  <sub>Zero daemon · Zero dependencies · Built on <a href="https://github.com/rar-file/claude-rpc">rar-file/claude-rpc</a> · <a href="./LICENSE">MIT License</a></sub>
</div>
