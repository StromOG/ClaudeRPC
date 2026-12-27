// Built-in customizable Discord Rich Presence themes.
// Each theme defines `byStatus` templates, default `animationStyle`, and optional
// `largeImageText` / `activityType` overrides. Users can apply a theme via
// `rpc_set_theme` or customize any individual field in config.json.

export const THEMES = {
  default: {
    label: 'Classic Enhanced',
    description: 'Clean claude-rpc layout with live animated glyph & sub-status frames',
    animationStyle: 'sparkle',
    byStatus: {
      working: {
        details: '{animFrame} Working in {project}',
        state:   '{subStatusLabel} · {currentFilePretty} · {toolElapsed} · {tokensLabel}',
        largeImageText: 'Working on a {fileLang} file',
        rotation: [
          { details: '{animFrame} {sessionMilestoneLabel} · {project}', state: '{tokensLabel} · {messagesLabel}', requires: ['sessionMilestoneHit'] },
          { details: '{animFrame} Usage · {usageWeeklyPct}% weekly', state: '{weekUsageBar} · {usageStateLabel}', requires: ['usageWeeklyPct'] },
        ],
      },
      thinking: {
        details: '{animFrame} Thinking in {project}',
        state:   '{modelPretty} · {messagesLabel} · {tokensLabel}',
        largeImageText: 'Reasoning with {modelPretty}',
      },
      compacting: {
        details: '{animFrame} Compacting context · {project}',
        state:   '{modelPretty} · {messagesLabel}',
        largeImageText: 'Compacting · {compactTriggerLabel}',
      },
      shipped: {
        details: '✦ {justShippedLabel} · {project}',
        state:   '{lastCommit}',
        largeImageText: '{justShippedLabel}',
      },
      error: {
        details: '! Tool error in {project}',
        state:   '{errorSummary} · {modelPretty}',
        largeImageText: 'Recovering from error',
      },
      notification: {
        details: 'Waiting on you · {project}',
        state:   '{modelPretty} · {messagesLabel}',
        largeImageText: 'Permission needed',
      },
      idle: {
        details: '{animFrame} Idle in {project}',
        state:   '{modelPretty} · {todayHours} today',
        largeImageKey: 'clawd-coffee.gif',
        largeImageText: 'Idle · {modelPretty}',
        rotation: [
          { details: '{animFrame} This week · {weekHours}',            state: '{weekPromptsLabel} · {weekTokensFmt} tokens', largeImageKey: 'clawd-reading.gif',          requires: ['weekActiveMs'] },
          { details: '{animFrame} {streakLabel}',                      state: '{daysSinceFirstLabel} · {allSessionsLabel}',  largeImageKey: 'clawd-celebrating.gif',      requires: ['streakIsMilestone'] },
          { details: '{animFrame} Hotspot · {topEditedFile}',          state: '{topEditedCountLabel} · {topEditedAgeLabel}', largeImageKey: 'clawd-debugging.gif',        requires: ['topEditedCount'] },
          { details: '{animFrame} Model split',                        state: '{modelSplitLabel}',                           largeImageKey: 'clawd-opus.gif',             requires: ['modelSplitLabel'] },
          { details: '{animFrame} {allHours} on Claude all-time',      state: '{allSessionsLabel} · {allMessagesFmt} prompts', largeImageKey: 'clawd-working-typing.gif', requires: ['allSessions'] },
          { details: '{animFrame} Lifetime · {allTokensFmt} tokens',   state: '{allToolsFmt} tool calls · {allFilesFmt} files', largeImageKey: 'clawd-terminal.gif',      requires: ['allTools'] },
          { details: '{animFrame} {allFreshTokensFmt} fresh tokens',   state: '{allCachePctLabel}',                          largeImageKey: 'clawd-compacting.gif',       requires: ['allCachePctLabel'] },
          { details: '{animFrame} Code churn · {linesAddedFmt} added', state: '{linesNetFmt} net · {topLanguage}',             largeImageKey: 'clawd-working-building.gif', requires: ['topLanguage'] },
          { details: '{animFrame} Cost · {todayCostFmt} today',        state: '{allCostFmt} all-time',                         largeImageKey: 'clawd-shipped.gif',          requires: ['allCost'] },
          { details: '{animFrame} Usage · {usageWeeklyPct}% weekly',   state: '{weekUsageBar} · {usageStateLabel}',          largeImageKey: 'clawd-thinking.gif',         requires: ['usageWeeklyPct'] },
          { details: '{animFrame} Daily goal · {goalBar}',             state: '{goalLabel}',                                 largeImageKey: 'clawd-sonnet.gif',           requires: ['goalLabel'] },
          { details: '{animFrame} Budget · {budgetBar}',               state: '{budgetLabel}',                               largeImageKey: 'clawd-haiku.gif',            requires: ['budgetLabel'] },
        ],
      },
    },
  },

  cyber: {
    label: 'Cyber Operator',
    description: 'Sharp terminal/operator framing with wave bars and dense status tags',
    animationStyle: 'wave',
    byStatus: {
      working: {
        details: '[{animFrame}] EXEC // {project}',
        state:   '{subStatusLabel} >> {currentFilePretty} · {tokensFmt} tok',
        largeImageText: 'MODEL:{modelPretty} // {fileLang}',
      },
      thinking: {
        details: '[{animFrame}] REASON // {project}',
        state:   '{modelPretty} >> {messagesLabel} · {tokensFmt} tok',
        largeImageText: 'SYNTHESIZING // {modelPretty}',
      },
      compacting: {
        details: '[{animFrame}] COMPACT // {project}',
        state:   'MEM-SQUASH >> {compactTriggerLabel}',
        largeImageText: 'COMPRESSING CONTEXT',
      },
      shipped: {
        details: '[OK] SHIPPED // {project}',
        state:   '{justShippedLabel} · {lastCommit}',
        largeImageText: 'DEPLOYED',
      },
      error: {
        details: '[ERR] FAULT // {project}',
        state:   '{errorSummary}',
        largeImageText: 'RECOVERY MODE',
      },
      notification: {
        details: '[!] INPUT REQ // {project}',
        state:   'AWAITING OPERATOR · {modelPretty}',
        largeImageText: 'BLOCKED ON USER',
      },
      idle: {
        details: '[--] STANDBY // {project}',
        state:   '{modelPretty} · {todayHours} · {allCostFmt} total',
        largeImageText: 'IDLE // {streakLabel}',
        rotation: [
          { details: '[STAT] {allTokensFmt} tok', state: '{allSessionsLabel} · {allHours}', requires: ['allSessions'] },
          { details: '[CHURN] {linesAddedFmt}+',  state: '{linesNetFmt} net · {topLanguage}', requires: ['topLanguage'] },
        ],
      },
    },
  },

  cozy: {
    label: 'Cozy Vibes',
    description: 'Soft, friendly status phrasing with gentle pulse dots',
    animationStyle: 'pulse',
    byStatus: {
      working: {
        details: '{animFrame} tinkering on {project}',
        state:   '{subStatusLabel} · {currentFilePretty}',
        largeImageText: 'sipping coffee & coding in {fileLang}',
      },
      thinking: {
        details: '{animFrame} daydreaming about {project}',
        state:   '{modelPretty} · {messagesLabel}',
        largeImageText: 'brewing ideas',
      },
      compacting: {
        details: '{animFrame} tidying up context in {project}',
        state:   'keeping things neat',
        largeImageText: 'spring cleaning memory',
      },
      shipped: {
        details: '✿ shipped in {project}',
        state:   '{justShippedLabel}',
        largeImageText: 'woohoo!',
      },
      error: {
        details: '{animFrame} untangling a knot in {project}',
        state:   '{errorSummary}',
        largeImageText: 'oops, fixing it',
      },
      notification: {
        details: 'hey, need a hand in {project}',
        state:   '{modelPretty} waiting on you',
        largeImageText: 'tap tap',
      },
      idle: {
        details: 'taking a breather · {project}',
        state:   '{todayHours} coded today',
        largeImageText: 'warm mug, calm mind',
        rotation: [
          { details: '{streakLabel} going strong', state: '{todayCostFmt} today · {weekHours} this week', requires: ['weekActiveMs'] },
        ],
      },
    },
  },

  minimal: {
    label: 'Minimal',
    description: 'Clean and quiet — just status and project',
    animationStyle: 'dots',
    byStatus: {
      working:      { details: 'Working in {project}',   state: '{modelPretty}', largeImageText: 'Claude Code' },
      thinking:     { details: 'Thinking in {project}',  state: '{modelPretty}', largeImageText: 'Claude Code' },
      compacting:   { details: 'Compacting context',     state: '{project}',     largeImageText: 'Claude Code' },
      shipped:      { details: 'Shipped · {project}',    state: '{justShippedLabel}', largeImageText: 'Claude Code' },
      error:        { details: 'Debugging · {project}',  state: '{modelPretty}', largeImageText: 'Claude Code' },
      notification: { details: 'Waiting for input',      state: '{project}',     largeImageText: 'Claude Code' },
      idle:         { details: 'Idle',                   state: '{modelPretty}', largeImageText: 'Claude Code' },
    },
  },

  nerd: {
    label: 'Telemetry Nerd',
    description: 'Maximum stats density: cache %, tokens, churn, cost, branch, usage',
    animationStyle: 'braille',
    byStatus: {
      working: {
        details: '{animFrame} {project} ({gitBranch})',
        state:   '{subStatusLabel} · {tokensFmt} tok · {todayCostFmt} · {toolElapsed}',
        largeImageText: '{modelPretty} · {allCachePctLabel}',
        rotation: [
          { details: '{animFrame} Churn · {linesAddedFmt}+ {linesNetFmt} net', state: '{topLanguage} · {allTokensFmt} total', requires: ['topLanguage'] },
          { details: '{animFrame} Usage · {weekUsageBar} {usageWeeklyPct}%',   state: '{usageStateLabel}', requires: ['usageWeeklyPct'] },
        ],
      },
      thinking: {
        details: '{animFrame} Thinking · {project} ({gitBranch})',
        state:   '{modelPretty} · {tokensFmt} tok · {allCachePctLabel}',
        largeImageText: 'Context active · {messagesLabel}',
      },
      compacting: {
        details: '{animFrame} Compacting · {project}',
        state:   '{compactTriggerLabel} · {compactionsTodayLabel}',
        largeImageText: 'Rewriting context window',
      },
      shipped: {
        details: '✓ {justShippedLabel} ({gitBranch})',
        state:   '{lastCommit}',
        largeImageText: '{project}',
      },
      error: {
        details: '✗ Error · {project} ({gitBranch})',
        state:   '{errorSummary} · {tokensFmt} tok',
        largeImageText: 'Tool failure',
      },
      notification: {
        details: '? Prompt · {project}',
        state:   '{modelPretty} · {todayCostFmt} today',
        largeImageText: 'Awaiting approval',
      },
      idle: {
        details: 'Idle · {project} ({gitBranch})',
        state:   '{todayHours} · {todayCostFmt} · {allHours} total',
        largeImageText: '{modelSplitLabel}',
        rotation: [
          { details: 'Cache · {allCachePctLabel}', state: '{cacheSavedLabel} · {allFreshTokensFmt} fresh', requires: ['allCachePctLabel'] },
          { details: 'Models · {modelSplitLabel}', state: '{allCostFmt} all-time · {allSessionsLabel}', requires: ['modelSplitLabel'] },
        ],
      },
    },
  },

  stealth: {
    label: 'Stealth',
    description: 'Zero project, file, branch, or repo leakage — safe for private work',
    animationStyle: 'orbit',
    forcePrivacy: 'hidden-details',
    byStatus: {
      working:      { details: '{animFrame} Coding with Claude', state: '{modelPretty} · {tokensLabel}', largeImageText: 'Private session' },
      thinking:     { details: '{animFrame} Reasoning',          state: '{modelPretty}', largeImageText: 'Private session' },
      compacting:   { details: '{animFrame} Compacting context', state: '{modelPretty}', largeImageText: 'Private session' },
      shipped:      { details: '✦ Shipped an update',            state: '{modelPretty}', largeImageText: 'Private session' },
      error:        { details: '{animFrame} Debugging',          state: '{modelPretty}', largeImageText: 'Private session' },
      notification: { details: 'Waiting on user',                state: '{modelPretty}', largeImageText: 'Private session' },
      idle:         { details: 'Idle',                           state: '{modelPretty} · {todayHours} today', largeImageText: 'Private session' },
    },
  },

  flex: {
    label: 'Stats Flex',
    description: 'Spotlights lifetime hours, streaks, tokens, and shipped commits',
    animationStyle: 'blocks',
    byStatus: {
      working: {
        details: '{animFrame} {allHours} · {streakLabel}',
        state:   '{project} · {allTokensFmt} tok lifetime',
        largeImageText: '{modelPretty} · {allSessionsLabel}',
        rotation: [
          { details: '{animFrame} Working in {project}', state: '{tokensLabel} · {todayCostFmt} today' },
          { details: '{animFrame} {goalBar} Daily goal', state: '{goalLabel}', requires: ['goalLabel'] },
        ],
      },
      thinking: {
        details: '{animFrame} {streakLabel} · {project}',
        state:   '{allHours} all-time · {modelPretty}',
        largeImageText: '{allTokensFmt} tokens total',
      },
      compacting: {
        details: '{animFrame} Deep session in {project}',
        state:   '{allHours} all-time · {messagesLabel}',
        largeImageText: 'Compacting context',
      },
      shipped: {
        details: '★ {justShippedLabel} · {streakLabel}',
        state:   '{lastCommit}',
        largeImageText: '{project}',
      },
      error: {
        details: '{animFrame} Squashing bugs in {project}',
        state:   '{errorSummary}',
        largeImageText: '{streakLabel}',
      },
      notification: {
        details: 'Waiting on you · {streakLabel}',
        state:   '{project} · {todayHours} today',
        largeImageText: 'Input needed',
      },
      idle: {
        details: '{allHours} on Claude · {streakLabel}',
        state:   '{allTokensFmt} tokens · {allSessionsLabel}',
        largeImageText: '{daysSinceFirstLabel}',
        rotation: [
          { details: 'Code churn · {linesAddedFmt} added', state: '{linesNetFmt} net · {topLanguage}', requires: ['topLanguage'] },
          { details: 'Top file · {topEditedFile}',         state: '{topEditedCountLabel}', requires: ['topEditedCount'] },
        ],
      },
    },
  },
};

export function resolveThemeByStatus(config = {}) {
  const name = config.theme || 'default';
  const theme = THEMES[name] || THEMES.default;
  // Honor the active theme's animated templates by default so live {animFrame},
  // sub-status labels, and progress bars work even over legacy claude-rpc configs.
  // Opt back into raw config.presence.byStatus with `useLegacyTemplates: true`.
  if (config.useLegacyTemplates === true && config.presence?.byStatus) {
    return { ...theme.byStatus, ...config.presence.byStatus };
  }
  return theme.byStatus;
}
