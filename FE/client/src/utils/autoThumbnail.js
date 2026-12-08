/**
 * Deterministic, domain-aware SVG thumbnail generator for projects
 * that do not have custom uploaded screenshots.
 * Matches DevVerse's dark-obsidian (#07080c) + frosted glass + neon glow aesthetic.
 */

const DOMAIN_RULES = [
  {
    id: 'medical',
    re: /\b(health|healthcare|medical|medicine|doctor|clinic|patient|hospital|pharmacy|nurse|therapy|diagnosis)\b/i,
    primary: '#4fe3c1',
    secondary: '#7c6fff',
  },
  {
    id: 'food',
    re: /\b(food|restaurant|ordering|menu|delivery|kitchen|dining|meal|recipe|cafe)\b/i,
    primary: '#ffb86b',
    secondary: '#ff6b5b',
  },
  {
    id: 'onboarding',
    re: /\b(onboarding|employee|hr|resume|hiring|recruit|document intake|id issuance)\b/i,
    primary: '#7c6fff',
    secondary: '#4fe3c1',
  },
  {
    id: 'ai',
    re: /\b(ai|ml|llm|neural|agent|gpt|transformer|vector|rag|diffusion|vision|nlp|deep learning|model)\b/i,
    primary: '#7c6fff',
    secondary: '#4fe3c1',
  },
  {
    id: 'security',
    re: /\b(auth|security|oauth|webauthn|passkey|encrypt|cipher|vault|zero-trust|firewall|jwt|ssl)\b/i,
    primary: '#4fe3c1',
    secondary: '#f0c419',
  },
  {
    id: 'blockchain',
    re: /\b(web3|blockchain|crypto|defi|solidity|smart contract|wallet|nft|token|dao|ethereum)\b/i,
    primary: '#f0c419',
    secondary: '#7c6fff',
  },
  {
    id: 'database',
    re: /\b(database|db|sql|postgres|mongo|redis|storage|cache|time-series|query|warehouse|kv)\b/i,
    primary: '#4fe3c1',
    secondary: '#7c6fff',
  },
  {
    id: 'cloud',
    re: /\b(cloud|devops|docker|kubernetes|k8s|ci\/cd|terraform|serverless|edge|gateway|microservice)\b/i,
    primary: '#7c6fff',
    secondary: '#ffb86b',
  },
  {
    id: 'finance',
    re: /\b(finance|fintech|invoice|expense|payment|stripe|ledger|budget|billing|stock|trading)\b/i,
    primary: '#4fe3c1',
    secondary: '#ffb86b',
  },
  {
    id: 'realtime',
    re: /\b(realtime|chat|websocket|stream|collab|kanban|board|sync|task|workflow|automation)\b/i,
    primary: '#4fe3c1',
    secondary: '#ff6b5b',
  },
  {
    id: 'game3d',
    re: /\b(3d|voxel|game|webgl|three|shader|canvas|graphics|vr|ar|physics|render)\b/i,
    primary: '#4fe3c1',
    secondary: '#7c6fff',
  },
  {
    id: 'mobile',
    re: /\b(mobile|ios|android|flutter|react native|swift|kotlin|app)\b/i,
    primary: '#ff6b5b',
    secondary: '#7c6fff',
  },
  {
    id: 'cli',
    re: /\b(cli|terminal|shell|compiler|scaffolding|monorepo|sdk|linter|debugger|tool)\b/i,
    primary: '#7c6fff',
    secondary: '#4fe3c1',
  },
];

const FALLBACK_PALETTES = [
  { primary: '#7c6fff', secondary: '#4fe3c1' },
  { primary: '#4fe3c1', secondary: '#ffb86b' },
  { primary: '#ff6b5b', secondary: '#7c6fff' },
  { primary: '#ffb86b', secondary: '#ff6b5b' },
];

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function detectDomain(text, hash) {
  for (const rule of DOMAIN_RULES) {
    if (rule.re.test(text)) {
      return { id: rule.id, primary: rule.primary, secondary: rule.secondary };
    }
  }
  const pal = FALLBACK_PALETTES[hash % FALLBACK_PALETTES.length];
  return { id: 'prism', ...pal };
}

function renderMotif(domainId, primary, secondary, seed) {
  const rot = (seed % 14) - 7;
  switch (domainId) {
    case 'ai':
      return `
        <g stroke="${primary}" stroke-width="2.5" opacity="0.55">
          <line x1="640" y1="360" x2="430" y2="220"/>
          <line x1="640" y1="360" x2="860" y2="210"/>
          <line x1="640" y1="360" x2="420" y2="500"/>
          <line x1="640" y1="360" x2="850" y2="510"/>
          <line x1="430" y1="220" x2="860" y2="210" stroke="${secondary}"/>
          <line x1="420" y1="500" x2="850" y2="510" stroke="${secondary}"/>
        </g>
        <g>
          <rect x="570" y="290" width="140" height="140" rx="28" fill="rgba(20,24,38,0.84)" stroke="${primary}" stroke-width="2.5"/>
          <circle cx="640" cy="360" r="32" fill="${secondary}" fill-opacity="0.22" stroke="${secondary}" stroke-width="2.5"/>
          <circle cx="430" cy="220" r="24" fill="rgba(20,24,38,0.9)" stroke="${primary}" stroke-width="2.5"/>
          <circle cx="860" cy="210" r="24" fill="rgba(20,24,38,0.9)" stroke="${secondary}" stroke-width="2.5"/>
          <circle cx="420" cy="500" r="22" fill="rgba(20,24,38,0.9)" stroke="${secondary}" stroke-width="2.5"/>
          <circle cx="850" cy="510" r="22" fill="rgba(20,24,38,0.9)" stroke="${primary}" stroke-width="2.5"/>
        </g>`;
    case 'security':
      return `
        <g transform="translate(640,360)">
          <circle r="210" fill="none" stroke="${primary}" stroke-opacity="0.22" stroke-width="2" stroke-dasharray="10 8"/>
          <path d="M 0 -165 L 135 -105 L 115 45 C 102 125 45 168 0 190 C -45 168 -102 125 -115 45 L -135 -105 Z" fill="rgba(20,24,38,0.82)" stroke="${primary}" stroke-width="3"/>
          <circle cx="0" cy="-5" r="46" fill="${secondary}" fill-opacity="0.16" stroke="${secondary}" stroke-width="3"/>
          <rect x="-12" y="-12" width="24" height="30" rx="6" fill="${primary}"/>
        </g>`;
    case 'database':
      return `
        <g transform="translate(640,360)">
          <rect x="-150" y="-145" width="300" height="290" rx="34" fill="rgba(20,24,38,0.82)" stroke="${primary}" stroke-width="2.5"/>
          <ellipse cx="0" cy="-70" rx="95" ry="26" fill="${primary}" fill-opacity="0.18" stroke="${primary}" stroke-width="2.5"/>
          <path d="M -95 -70 L -95 75 A 95 26 0 0 0 95 75 L 95 -70" fill="rgba(79,227,193,0.06)" stroke="${primary}" stroke-width="2.5"/>
          <path d="M -95 2 A 95 26 0 0 0 95 2" fill="none" stroke="${secondary}" stroke-width="2.5"/>
        </g>`;
    case 'blockchain':
      return `
        <g transform="translate(640,360)">
          <polygon points="-220,0 -150,-90 -50,-90 20,0 -50,90 -150,90" fill="rgba(20,24,38,0.84)" stroke="${primary}" stroke-width="2.5"/>
          <polygon points="-20,0 50,-90 150,-90 220,0 150,90 50,90" fill="rgba(20,24,38,0.84)" stroke="${secondary}" stroke-width="2.5"/>
          <line x1="-50" y1="0" x2="50" y2="0" stroke="${primary}" stroke-width="4"/>
          <circle cx="-100" cy="0" r="24" fill="${primary}" fill-opacity="0.24" stroke="${primary}" stroke-width="2"/>
          <circle cx="120" cy="0" r="24" fill="${secondary}" fill-opacity="0.24" stroke="${secondary}" stroke-width="2"/>
        </g>`;
    case 'cloud':
      return `
        <g>
          <path d="M 320 360 C 480 200, 800 200, 960 360" fill="none" stroke="${secondary}" stroke-width="3" stroke-opacity="0.65"/>
          <path d="M 320 360 C 480 520, 800 520, 960 360" fill="none" stroke="${primary}" stroke-width="3" stroke-opacity="0.65"/>
          <rect x="250" y="300" width="140" height="120" rx="22" fill="rgba(20,24,38,0.86)" stroke="${primary}" stroke-width="2.5"/>
          <rect x="570" y="280" width="140" height="160" rx="24" fill="rgba(20,24,38,0.9)" stroke="${secondary}" stroke-width="3"/>
          <rect x="890" y="300" width="140" height="120" rx="22" fill="rgba(20,24,38,0.86)" stroke="${primary}" stroke-width="2.5"/>
        </g>`;
    case 'finance':
      return `
        <g transform="translate(640,380)">
          <rect x="-240" y="-170" width="480" height="320" rx="28" fill="rgba(20,24,38,0.82)" stroke="rgba(255,255,255,0.16)" stroke-width="2"/>
          <rect x="-150" y="10" width="52" height="90" rx="10" fill="${primary}" fill-opacity="0.35" stroke="${primary}" stroke-width="2"/>
          <rect x="-65" y="-40" width="52" height="140" rx="10" fill="${secondary}" fill-opacity="0.35" stroke="${secondary}" stroke-width="2"/>
          <rect x="20" y="-95" width="52" height="195" rx="10" fill="${primary}" fill-opacity="0.5" stroke="${primary}" stroke-width="2"/>
          <rect x="105" y="-130" width="52" height="230" rx="10" fill="${secondary}" fill-opacity="0.55" stroke="${secondary}" stroke-width="2"/>
        </g>`;
    case 'realtime':
      return `
        <g transform="translate(640,360) rotate(${rot})">
          <rect x="-280" y="-130" width="160" height="260" rx="22" fill="rgba(20,24,38,0.84)" stroke="${primary}" stroke-width="2.5"/>
          <rect x="-80" y="-155" width="160" height="280" rx="22" fill="rgba(20,24,38,0.9)" stroke="${secondary}" stroke-width="2.5"/>
          <rect x="120" y="-130" width="160" height="260" rx="22" fill="rgba(20,24,38,0.84)" stroke="${primary}" stroke-width="2.5"/>
          <rect x="-54" y="-110" width="108" height="58" rx="12" fill="${secondary}" fill-opacity="0.22" stroke="${secondary}" stroke-width="2"/>
        </g>`;
    case 'game3d':
      return `
        <g transform="translate(640,360)">
          <polygon points="0,-160 150,-75 0,10 -150,-75" fill="${primary}" fill-opacity="0.26" stroke="${primary}" stroke-width="2.5"/>
          <polygon points="-150,-75 0,10 0,180 -150,95" fill="rgba(20,24,38,0.88)" stroke="${secondary}" stroke-width="2.5"/>
          <polygon points="150,-75 0,10 0,180 150,95" fill="rgba(30,36,56,0.88)" stroke="${primary}" stroke-width="2.5"/>
        </g>`;
    case 'mobile':
      return `
        <g transform="translate(640,360) rotate(${rot})">
          <rect x="-110" y="-200" width="220" height="400" rx="34" fill="rgba(20,24,38,0.88)" stroke="${primary}" stroke-width="3"/>
          <rect x="-40" y="-182" width="80" height="12" rx="6" fill="rgba(255,255,255,0.22)"/>
          <circle cx="0" cy="-20" r="56" fill="${secondary}" fill-opacity="0.18" stroke="${secondary}" stroke-width="2.5"/>
          <rect x="-72" y="75" width="144" height="52" rx="14" fill="${primary}" fill-opacity="0.2" stroke="${primary}" stroke-width="2"/>
        </g>`;
    case 'cli':
      return `
        <g transform="translate(640,360)">
          <rect x="-250" y="-155" width="500" height="310" rx="26" fill="rgba(16,19,28,0.9)" stroke="${primary}" stroke-width="2.5"/>
          <circle cx="-205" cy="-115" r="8" fill="#ff6b5b"/>
          <circle cx="-178" cy="-115" r="8" fill="#ffb86b"/>
          <circle cx="-151" cy="-115" r="8" fill="#4fe3c1"/>
          <polyline points="-195,-45 -155,-15 -195,15" fill="none" stroke="${secondary}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
          <line x1="-130" y1="15" x2="-40" y2="15" stroke="${primary}" stroke-width="6" stroke-linecap="round"/>
          <rect x="-195" y="65" width="320" height="16" rx="8" fill="rgba(255,255,255,0.14)"/>
        </g>`;
    default:
      return `
        <g transform="translate(640,360) rotate(${rot})">
          <circle r="195" fill="none" stroke="${primary}" stroke-opacity="0.3" stroke-width="2.5"/>
          <circle r="130" fill="none" stroke="${secondary}" stroke-opacity="0.45" stroke-width="2.5" stroke-dasharray="14 10"/>
          <polygon points="0,-115 110,75 -110,75" fill="rgba(20,24,38,0.85)" stroke="${primary}" stroke-width="3"/>
          <circle cx="0" cy="12" r="34" fill="${secondary}" fill-opacity="0.24" stroke="${secondary}" stroke-width="2.5"/>
        </g>`;
  }
}

/**
 * Generate a bespoke 1280x720 SVG data URL thumbnail from project metadata.
 */
export function generateAutoThumbnailDataUrl(project = {}) {
  const tags = Array.isArray(project.tags) ? project.tags.join(' ') : '';
  const text = `${project.title || ''} ${project.desc || project.tagline || ''} ${project.category || ''} ${tags}`;
  const hash = hashString(text || 'devverse');
  const { id, primary, secondary } = detectDomain(text, hash);
  const motif = renderMotif(id, primary, secondary, hash);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720">
    <defs>
      <radialGradient id="bg" cx="50%" cy="45%" r="70%">
        <stop offset="0%" stop-color="#12172a"/>
        <stop offset="100%" stop-color="#07080c"/>
      </radialGradient>
      <radialGradient id="g1" cx="25%" cy="28%" r="45%">
        <stop offset="0%" stop-color="${primary}" stop-opacity="0.36"/>
        <stop offset="100%" stop-color="${primary}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="g2" cx="78%" cy="74%" r="48%">
        <stop offset="0%" stop-color="${secondary}" stop-opacity="0.32"/>
        <stop offset="100%" stop-color="${secondary}" stop-opacity="0"/>
      </radialGradient>
      <pattern id="dots" width="28" height="28" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r="1.2" fill="rgba(255,255,255,0.08)"/>
      </pattern>
    </defs>
    <rect width="1280" height="720" fill="url(#bg)"/>
    <rect width="1280" height="720" fill="url(#g1)"/>
    <rect width="1280" height="720" fill="url(#g2)"/>
    <rect width="1280" height="720" fill="url(#dots)"/>
    ${motif}
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
