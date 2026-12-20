// In-card Discord text animations, Unicode progress bars, and Clawd GIF catalog.
//
// In-card animations work natively in Discord TODAY with zero asset hosting:
// each tick picks the next glyph frame (rate-limited safely inside Discord's
// SET_ACTIVITY window). GIF animations ship locally in assets/animations/ and
// can be served via `assetsBaseUrl` (GitHub Raw / Pages / R2) or uploaded as
// Discord Developer Portal app assets.

export const LIVE_HOSTED_DEFAULTS = {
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
  { id: 'working-building', file: 'clawd-working-building.gif', category: 'status', origin: 'upstream', description: 'Clawd building with hard hat and hammer' },
  { id: 'working-typing',   file: 'clawd-working-typing.gif',   category: 'status', origin: 'upstream', description: 'Clawd typing intensely on laptop' },
  { id: 'sleeping',         file: 'clawd-sleeping.gif',         category: 'status', origin: 'upstream', description: 'Clawd sleeping peacefully while idle' },
  { id: 'notification',     file: 'clawd-notification.gif',     category: 'status', origin: 'upstream', description: 'Clawd bouncing for permission/input' },
  { id: 'shipped',          file: 'clawd-shipped.gif',          category: 'status', origin: 'new',      description: 'Clawd jumping with green checkmark, rocket, and confetti' },
  { id: 'compacting',       file: 'clawd-compacting.gif',       category: 'status', origin: 'new',      description: 'Clawd squishing context blocks into a glowing cube' },
  { id: 'debugging',        file: 'clawd-debugging.gif',        category: 'substatus', origin: 'new',   description: 'Clawd hunting a pixel bug with a magnifying glass' },
  { id: 'thinking',         file: 'clawd-thinking.gif',         category: 'status', origin: 'new',      description: 'Clawd pondering with animated thought cloud dots' },
  { id: 'reading',          file: 'clawd-reading.gif',          category: 'substatus', origin: 'new',   description: 'Clawd reading a glowing book with flipping pages' },
  { id: 'terminal',         file: 'clawd-terminal.gif',         category: 'substatus', origin: 'new',   description: 'Clawd driving a glowing green CRT terminal' },
  { id: 'coffee',           file: 'clawd-coffee.gif',           category: 'idle',   origin: 'new',      description: 'Clawd relaxing beside a steaming coffee mug' },
  { id: 'celebrating',      file: 'clawd-celebrating.gif',      category: 'milestone', origin: 'new',   description: 'Clawd dancing with gold trophy and sparkles' },
  { id: 'opus',             file: 'clawd-opus.gif',             category: 'model',  origin: 'new',      description: 'Clawd wearing a gold crown with cosmic purple aura' },
  { id: 'sonnet',           file: 'clawd-sonnet.gif',           category: 'model',  origin: 'new',      description: 'Clawd with cyan headphones and floating notes' },
  { id: 'haiku',            file: 'clawd-haiku.gif',            category: 'model',  origin: 'new',      description: 'Clawd dashing fast with cherry blossom petals' },
  { id: 'error',            file: 'clawd-error.gif',            category: 'status', origin: 'new',      description: 'Clawd startled under a blinking red alert badge' },
];

export const GIF_PACKS = {
  // Default out-of-the-box pack: uses live hosted claude-rpc.com GIFs (zero setup)
  hosted: {
    label: 'Hosted Default',
    description: 'Uses live cdn.qualit.ly GIF URLs — works immediately with no setup',
    statusAssets: { ...LIVE_HOSTED_DEFAULTS },
    modelAssets: {},
  },
  // Full 16-GIF pack: requires `assetsBaseUrl` (e.g. https://raw.githubusercontent.com/<you>/<repo>/main/assets/animations)
  // OR uploading assets with matching asset key names to your Discord app
  'clawd-extended': {
    label: 'Clawd Extended (16 GIFs)',
    description: 'Maps every status, sub-status, and model to the new bundled Clawd animations',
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
};

export function getAnimationFrame(style = 'sparkle', tick = 0, status = 'working') {
  if (status === 'stale' || style === 'none') return '';
  if (status === 'idle' && style !== 'pulse' && style !== 'dots') {
    const idleFrames = ['·', '°', '·', ' '];
    return idleFrames[Math.abs(tick) % idleFrames.length].trim();
  }
  const spec = TEXT_ANIMATIONS[style] || TEXT_ANIMATIONS.sparkle;
  if (!spec.frames.length) return '';
  return spec.frames[Math.abs(tick) % spec.frames.length];
}

export function renderBar(pct, width = 5, fill = '▓', empty = '░') {
  const n = Number(pct);
  if (!Number.isFinite(n) || n <= 0) return empty.repeat(width);
  const clamped = Math.max(0, Math.min(100, n));
  const filled = Math.round((clamped / 100) * width);
  return fill.repeat(filled) + empty.repeat(width - filled);
}

// Resolve a GIF/image entry against an optional `assetsBaseUrl`.
// - Full http(s):// or mp: URLs pass through unchanged.
// - Filenames ending in .gif/.png/.webp combine with assetsBaseUrl if configured.
// - Bare names without extension pass through as Discord Developer Portal asset keys.
// - If a filename has no assetsBaseUrl, fall back to the live hosted claude-rpc.com asset
//   for that status so Discord never displays a broken image.
export function resolveAssetUrl(key, config = {}, status = 'working') {
  if (!key) return null;
  const s = String(key).trim();
  if (!s) return null;
  if (/^(https?:\/\/|mp:)/i.test(s)) return s;
  const isFile = /\.(gif|png|jpe?g|webp|apng)$/i.test(s);
  if (!isFile) return s; // Discord Developer Portal uploaded asset key
  const base = String(config.assetsBaseUrl || '').trim().replace(/\/+$/, '');
  if (base && /^https?:\/\//i.test(base)) return `${base}/${s}`;
  return LIVE_HOSTED_DEFAULTS[status] || LIVE_HOSTED_DEFAULTS.working;
}

export function statusAssetKeyFor(config = {}, status = 'working', subStatus = null, model = null) {
  const sa = config.statusAssets || {};
  const ssa = config.subStatusAssets || {};
  // Explicit custom URL/key for a sub-status takes highest priority when actively working
  if (status === 'working' && subStatus) {
    if (ssa[subStatus]) return resolveAssetUrl(ssa[subStatus], config, subStatus);
    if (sa[subStatus]) return resolveAssetUrl(sa[subStatus], config, subStatus);
  }
  if (sa[status]) return resolveAssetUrl(sa[status], config, status);
  // Per-model art (never when stale)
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
