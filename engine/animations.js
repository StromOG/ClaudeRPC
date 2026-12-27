// In-card Discord text animations, Unicode progress bars, and Clawd GIF catalog.
//
// All 16 Clawd pixel-art GIFs are hosted directly from this repo's main branch
// (verified HTTP 200 image/gif and proxied natively by Discord Rich Presence).
// Users can override `assetsBaseUrl` to use any CDN, R2 bucket, or Discord app
// Developer Portal asset keys.

export const DEFAULT_ASSETS_BASE_URL =
  'https://raw.githubusercontent.com/StromOG/ClaudeRPC/main/assets/animations';

export const FALLBACK_HOSTED_DEFAULTS = {
  working:      'https://cdn.qualit.ly/clawd-working-building.gif',
  thinking:     'https://cdn.qualit.ly/clawd-working-typing.gif',
  compacting:   'https://cdn.qualit.ly/clawd-working-typing.gif',
  shipped:      'https://cdn.qualit.ly/clawd-working-building.gif',
  idle:         'https://cdn.qualit.ly/clawd-sleeping.gif',
  stale:        'https://cdn.qualit.ly/clawd-sleeping.gif',
  notification: 'https://cdn.qualit.ly/clawd-notification.gif',
  error:        'https://cdn.qualit.ly/clawd-notification.gif',
  debugging:    'https://cdn.qualit.ly/clawd-working-building.gif',
  reading:      'https://cdn.qualit.ly/clawd-working-typing.gif',
  searching:    'https://cdn.qualit.ly/clawd-working-typing.gif',
  terminal:     'https://cdn.qualit.ly/clawd-working-building.gif',
  subagent:     'https://cdn.qualit.ly/clawd-working-building.gif',
};

export const LIVE_HOSTED_DEFAULTS = { ...FALLBACK_HOSTED_DEFAULTS };

export const TEXT_ANIMATIONS = {
  sparkle: {
    label: 'Sparkle',
    description: 'Shimmering Claude star cycle',
    frames: ['✦', '✧', '✶', '✷', '✸', '✷', '✶', '✧'],
  },
  braille: {
    label: 'Braille Spinner',
    description: 'Smooth CLI spinner glyphs',
    frames: ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'],
  },
  pulse: {
    label: 'Pulse Orb',
    description: 'Breathing circle meter',
    frames: ['○', '◔', '◑', '◕', '●', '◕', '◑', '◔'],
  },
  wave: {
    label: 'Signal Wave',
    description: 'Animated audio/activity equalizer',
    frames: ['▁▂▃', '▂▃▄', '▃▄▅', '▄▅▆', '▅▆▇', '▆▇█', '▇█▇', '▆▇▆', '▅▆▅', '▄▅▄'],
  },
  blocks: {
    label: 'Block Loader',
    description: 'Classic filling block progress',
    frames: ['▱▱▱▱', '▰▱▱▱', '▰▰▱▱', '▰▰▰▱', '▰▰▰▰', '▱▰▰▰', '▱▱▰▰', '▱▱▱▰'],
  },
  orbit: {
    label: 'Orbit',
    description: 'Rotating half-moon disc',
    frames: ['◐', '◓', '◑', '◒'],
  },
  terminal: {
    label: 'Terminal Cursor',
    description: 'Blinking shell prompt',
    frames: ['>_█', '>_ '],
  },
  dots: {
    label: 'Minimal Dots',
    description: 'Subtle stepping dots',
    frames: ['·', '··', '···', '····', '···', '··'],
  },
  arrow: {
    label: 'Chevron Stream',
    description: 'Forward-scrolling progress chevrons',
    frames: ['▸▹▹', '▹▸▹', '▹▹▸', '▹▹▹'],
  },
  none: {
    label: 'None',
    description: 'Disable in-card text animations',
    frames: [''],
  },
};

export const GIF_CATALOG = [
  { id: 'working-building', file: 'clawd-working-building.gif', category: 'status',    origin: 'upstream', description: 'Clawd building with hard hat and hammer' },
  { id: 'working-typing',   file: 'clawd-working-typing.gif',   category: 'status',    origin: 'upstream', description: 'Clawd typing intensely on laptop' },
  { id: 'sleeping',         file: 'clawd-sleeping.gif',         category: 'status',    origin: 'upstream', description: 'Clawd sleeping peacefully while idle' },
  { id: 'notification',     file: 'clawd-notification.gif',     category: 'status',    origin: 'upstream', description: 'Clawd bouncing for permission/input' },
  { id: 'shipped',          file: 'clawd-shipped.gif',          category: 'status',    origin: 'new',      description: 'Clawd jumping with green checkmark, rocket, and confetti' },
  { id: 'compacting',       file: 'clawd-compacting.gif',       category: 'status',    origin: 'new',      description: 'Clawd squishing context blocks into a glowing cube' },
  { id: 'debugging',        file: 'clawd-debugging.gif',        category: 'substatus', origin: 'new',      description: 'Clawd hunting a pixel bug with a magnifying glass' },
  { id: 'thinking',         file: 'clawd-thinking.gif',         category: 'status',    origin: 'new',      description: 'Clawd pondering with animated thought cloud dots' },
  { id: 'reading',          file: 'clawd-reading.gif',          category: 'substatus', origin: 'new',      description: 'Clawd reading a glowing book with flipping pages' },
  { id: 'terminal',         file: 'clawd-terminal.gif',         category: 'substatus', origin: 'new',      description: 'Clawd driving a glowing green CRT terminal' },
  { id: 'coffee',           file: 'clawd-coffee.gif',           category: 'idle',      origin: 'new',      description: 'Clawd relaxing beside a steaming coffee mug' },
  { id: 'celebrating',      file: 'clawd-celebrating.gif',      category: 'milestone', origin: 'new',      description: 'Clawd dancing with gold trophy and sparkles' },
  { id: 'opus',             file: 'clawd-opus.gif',             category: 'model',     origin: 'new',      description: 'Clawd wearing a gold crown with cosmic purple aura' },
  { id: 'sonnet',           file: 'clawd-sonnet.gif',           category: 'model',     origin: 'new',      description: 'Clawd with cyan headphones and floating notes' },
  { id: 'haiku',            file: 'clawd-haiku.gif',            category: 'model',     origin: 'new',      description: 'Clawd dashing fast with cherry blossom petals' },
  { id: 'error',            file: 'clawd-error.gif',            category: 'status',    origin: 'new',      description: 'Clawd startled under a blinking red alert badge' },
];

export const GIF_PACKS = {
  // Default out-of-the-box pack: all 16 Clawd GIFs hosted directly from StromOG/ClaudeRPC
  'clawd-extended': {
    label: 'Clawd Extended (16 GIFs)',
    description: 'Default pack — maps every status, sub-status, and model to all 16 Clawd animations',
    statusAssets: {
      working:      'clawd-working-building.gif',
      thinking:     'clawd-thinking.gif',
      compacting:   'clawd-compacting.gif',
      shipped:      'clawd-shipped.gif',
      notification: 'clawd-notification.gif',
      idle:         'clawd-coffee.gif',
      stale:        'clawd-sleeping.gif',
      error:        'clawd-error.gif',
      debugging:    'clawd-debugging.gif',
      reading:      'clawd-reading.gif',
      searching:    'clawd-debugging.gif',
      terminal:     'clawd-terminal.gif',
      subagent:     'clawd-celebrating.gif',
    },
    modelAssets: {
      opus:    'clawd-opus.gif',
      sonnet:  'clawd-sonnet.gif',
      haiku:   'clawd-haiku.gif',
      default: 'clawd-working-typing.gif',
    },
  },
  'clawd-model': {
    label: 'Clawd Model Showcase',
    description: 'Highlights Opus (crown), Sonnet (headphones), and Haiku (speed dash) animations',
    statusAssets: {
      compacting:   'clawd-compacting.gif',
      shipped:      'clawd-shipped.gif',
      notification: 'clawd-notification.gif',
      idle:         'clawd-coffee.gif',
      stale:        'clawd-sleeping.gif',
      error:        'clawd-error.gif',
    },
    modelAssets: {
      opus:    'clawd-opus.gif',
      sonnet:  'clawd-sonnet.gif',
      haiku:   'clawd-haiku.gif',
      default: 'clawd-working-typing.gif',
    },
  },
  'clawd-cozy': {
    label: 'Clawd Cozy',
    description: 'Relaxed vibe: coffee idle, reading, soft thinking',
    statusAssets: {
      working:      'clawd-reading.gif',
      thinking:     'clawd-thinking.gif',
      compacting:   'clawd-compacting.gif',
      shipped:      'clawd-celebrating.gif',
      notification: 'clawd-notification.gif',
      idle:         'clawd-coffee.gif',
      stale:        'clawd-sleeping.gif',
      error:        'clawd-error.gif',
    },
    modelAssets: {},
  },
  'clawd-hacker': {
    label: 'Clawd Terminal',
    description: 'CRT terminal, bug-hunting, rocket ships',
    statusAssets: {
      working:      'clawd-terminal.gif',
      thinking:     'clawd-thinking.gif',
      compacting:   'clawd-compacting.gif',
      shipped:      'clawd-shipped.gif',
      notification: 'clawd-notification.gif',
      idle:         'clawd-sleeping.gif',
      stale:        'clawd-sleeping.gif',
      error:        'clawd-error.gif',
      debugging:    'clawd-debugging.gif',
    },
    modelAssets: {},
  },
  hosted: {
    label: 'Fallback Hosted (4 GIFs)',
    description: 'Legacy cdn.qualit.ly 4-GIF fallback mirror',
    statusAssets: { ...FALLBACK_HOSTED_DEFAULTS },
    modelAssets: {},
  },
};

export function getAnimationFrame(style = 'sparkle', tick = 0, status = 'working') {
  if (status === 'stale' || style === 'none') return '';
  const spec = TEXT_ANIMATIONS[style] || TEXT_ANIMATIONS.sparkle;
  if (!spec.frames.length) return '';
  if (status === 'idle' && style !== 'pulse' && style !== 'dots' && style !== 'sparkle') {
    const gentle = ['✦', '✧', '·', '✧'];
    return gentle[Math.abs(tick) % gentle.length];
  }
  return spec.frames[Math.abs(tick) % spec.frames.length];
}

export function renderBar(pct, width = 5, fill = '▓', empty = '░') {
  const n = Number(pct);
  if (!Number.isFinite(n) || n <= 0) return empty.repeat(width);
  const clamped = Math.max(0, Math.min(100, n));
  const filled = Math.round((clamped / 100) * width);
  return fill.repeat(filled) + empty.repeat(width - filled);
}

// Resolve a GIF/image entry against `assetsBaseUrl` (defaults to this repo's
// verified GitHub Raw animations directory when unset).
export function resolveAssetUrl(key, config = {}, status = 'working') {
  if (!key) return null;
  const s = String(key).trim();
  if (!s) return null;
  if (/^(https?:\/\/|mp:)/i.test(s)) return s;
  const isFile = /\.(gif|png|jpe?g|webp|apng)$/i.test(s);
  if (!isFile) return s; // Discord Developer Portal uploaded asset key
  const rawBase = config.assetsBaseUrl === ''
    ? DEFAULT_ASSETS_BASE_URL
    : (config.assetsBaseUrl ?? DEFAULT_ASSETS_BASE_URL);
  const base = String(rawBase || '').trim().replace(/\/+$/, '');
  if (base && /^https?:\/\//i.test(base)) return `${base}/${s}`;
  return FALLBACK_HOSTED_DEFAULTS[status] || FALLBACK_HOSTED_DEFAULTS.working;
}

export function statusAssetKeyFor(config = {}, status = 'working', subStatus = null, model = null) {
  const sa = config.statusAssets || {};
  const ssa = config.subStatusAssets || {};
  if (status === 'working' && subStatus) {
    if (ssa[subStatus]) return resolveAssetUrl(ssa[subStatus], config, subStatus);
    if (sa[subStatus]) return resolveAssetUrl(sa[subStatus], config, subStatus);
  }
  if (sa[status]) return resolveAssetUrl(sa[status], config, status);
  if (config.modelAssets && model && status !== 'stale') {
    const m = String(model).toLowerCase();
    let pick = null;
    if (m.includes('fable')) pick = config.modelAssets.fable;
    else if (m.includes('opus')) pick = config.modelAssets.opus;
    else if (m.includes('sonnet')) pick = config.modelAssets.sonnet;
    else if (m.includes('haiku')) pick = config.modelAssets.haiku;
    if (!pick) pick = config.modelAssets.default;
    if (pick) return resolveAssetUrl(pick, config, status);
  }
  const fallback = config.presence?.largeImageKey;
  return resolveAssetUrl(fallback, config, status);
}
