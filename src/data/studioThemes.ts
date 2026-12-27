export interface StudioThemePalette {
  deskBg: string;
  barBg: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  accent: string;
}

export interface StudioTheme {
  id: string;
  name: string;
  isBuiltIn?: boolean;
  palette: StudioThemePalette;
}

export const ACTIVE_THEME_STORAGE_KEY = 'crayon64_active_theme_v1';
export const CUSTOM_THEMES_STORAGE_KEY = 'crayon64_custom_themes_v1';

export const CLASSIC_LIGHT_THEME_ID = 'classic-light';
export const DEFAULT_DARK_THEME_ID = 'dark-charcoal';

export const BUILT_IN_THEMES: StudioTheme[] = [
  {
    id: CLASSIC_LIGHT_THEME_ID,
    name: 'Classic Parchment',
    isBuiltIn: true,
    palette: {
      deskBg: '#E8E1D3',
      barBg: '#F5F0E6',
      surface: '#FCF9F2',
      surfaceAlt: '#EAE2D3',
      border: '#D4C9B4',
      text: '#1F1B16',
      accent: '#007A33',
    },
  },
  {
    id: DEFAULT_DARK_THEME_ID,
    name: 'Midnight Charcoal',
    isBuiltIn: true,
    palette: {
      deskBg: '#141210',
      barBg: '#1D1A17',
      surface: '#24211D',
      surfaceAlt: '#302B25',
      border: '#3E372F',
      text: '#F2ECE1',
      accent: '#007A33',
    },
  },
  {
    id: 'crimson-red',
    name: 'Crimson Red',
    isBuiltIn: true,
    palette: {
      deskBg: '#F2E5E4',
      barBg: '#FBF3F2',
      surface: '#FFFBF9',
      surfaceAlt: '#F0DFDC',
      border: '#E2C3BF',
      text: '#241414',
      accent: '#DC2626',
    },
  },
  {
    id: 'scarlet-dark',
    name: 'Scarlet Studio',
    isBuiltIn: true,
    palette: {
      deskBg: '#191012',
      barBg: '#231618',
      surface: '#2C1B1E',
      surfaceAlt: '#3B2428',
      border: '#523238',
      text: '#F9ECEE',
      accent: '#EF4444',
    },
  },
  {
    id: 'ocean-slate',
    name: 'Ocean Slate',
    isBuiltIn: true,
    palette: {
      deskBg: '#0F1A24',
      barBg: '#142230',
      surface: '#1A2B3C',
      surfaceAlt: '#243A50',
      border: '#314D69',
      text: '#EBF4FA',
      accent: '#0EA5E9',
    },
  },
  {
    id: 'cobalt-blue',
    name: 'Cobalt Blue',
    isBuiltIn: true,
    palette: {
      deskBg: '#DFE9F5',
      barBg: '#EEF4FC',
      surface: '#F8FBFF',
      surfaceAlt: '#DBE7F5',
      border: '#BDD0E8',
      text: '#111E2E',
      accent: '#2563EB',
    },
  },
  {
    id: 'berry-rose',
    name: 'Berry Rose',
    isBuiltIn: true,
    palette: {
      deskBg: '#F5E6EA',
      barBg: '#FBF0F3',
      surface: '#FFF8FA',
      surfaceAlt: '#F0DCE2',
      border: '#E1C0C9',
      text: '#2E161D',
      accent: '#BE185D',
    },
  },
  {
    id: 'forest-sage',
    name: 'Forest Sage',
    isBuiltIn: true,
    palette: {
      deskBg: '#DCE6DD',
      barBg: '#EBF2EC',
      surface: '#F6FAF6',
      surfaceAlt: '#DDE7DF',
      border: '#BCCDC0',
      text: '#17261B',
      accent: '#15803D',
    },
  },
  {
    id: 'emerald-dark',
    name: 'Emerald Studio',
    isBuiltIn: true,
    palette: {
      deskBg: '#0E1913',
      barBg: '#132219',
      surface: '#182B20',
      surfaceAlt: '#213A2B',
      border: '#2D4F3B',
      text: '#E9F7EE',
      accent: '#22C55E',
    },
  },
  {
    id: 'sunny-yellow',
    name: 'Sunny Yellow',
    isBuiltIn: true,
    palette: {
      deskBg: '#F4ECCB',
      barBg: '#FCF6DF',
      surface: '#FFFDF2',
      surfaceAlt: '#F2E6BA',
      border: '#E0CE8C',
      text: '#261E06',
      accent: '#EAB308',
    },
  },
  {
    id: 'gold-dark',
    name: 'Goldenrod Studio',
    isBuiltIn: true,
    palette: {
      deskBg: '#1B170C',
      barBg: '#251F10',
      surface: '#2E2613',
      surfaceAlt: '#3D3219',
      border: '#544522',
      text: '#FDF7E2',
      accent: '#FACC15',
    },
  },
  {
    id: 'amber-sunset',
    name: 'Amber Dusk',
    isBuiltIn: true,
    palette: {
      deskBg: '#1F1512',
      barBg: '#2B1D18',
      surface: '#34231D',
      surfaceAlt: '#442F27',
      border: '#593E33',
      text: '#FBF0E6',
      accent: '#EA580C',
    },
  },
  {
    id: 'prism-rainbow',
    name: 'Prism Rainbow',
    isBuiltIn: true,
    palette: {
      deskBg: '#F4ECFA',
      barBg: '#FFF7FA',
      surface: '#FFFFFF',
      surfaceAlt: '#EEF7FF',
      border: '#D9CBEF',
      text: '#231636',
      accent: '#DB2777',
    },
  },
];

export const RANDOM_THEME_SEEDS: StudioThemePalette[] = [
  {
    deskBg: '#1A1625',
    barBg: '#231D32',
    surface: '#2B243D',
    surfaceAlt: '#382F4E',
    border: '#4B3F68',
    text: '#F3EEFF',
    accent: '#8B5CF6',
  },
  {
    deskBg: '#E6EFF2',
    barBg: '#F1F7F9',
    surface: '#FAFDFF',
    surfaceAlt: '#DFECEF',
    border: '#BDD3D8',
    text: '#14262C',
    accent: '#0F766E',
  },
  {
    deskBg: '#221C14',
    barBg: '#2D251B',
    surface: '#362D21',
    surfaceAlt: '#473B2B',
    border: '#5C4D38',
    text: '#FAF2E3',
    accent: '#D97706',
  },
  {
    deskBg: '#EFEAF8',
    barBg: '#F7F3FC',
    surface: '#FCF9FF',
    surfaceAlt: '#E7DFF5',
    border: '#CFC1E6',
    text: '#231A35',
    accent: '#6D28D9',
  },
  {
    deskBg: '#111F1B',
    barBg: '#172A25',
    surface: '#1D352E',
    surfaceAlt: '#26443C',
    border: '#345C51',
    text: '#E6F5F0',
    accent: '#10B981',
  },
  {
    deskBg: '#F7ECDF',
    barBg: '#FCF4EA',
    surface: '#FFFBF5',
    surfaceAlt: '#F2E2CE',
    border: '#DFC7A9',
    text: '#2F1F10',
    accent: '#C2410C',
  },
];

function parseHex(hex: string): [number, number, number] {
  const clean = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  }
  return [128, 128, 128];
}

export function normalizeHex(hex: string, fallback = '#007A33'): string {
  const clean = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return `#${clean[0]}${clean[0]}${clean[1]}${clean[1]}${clean[2]}${clean[2]}`.toUpperCase();
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return `#${clean.toUpperCase()}`;
  }
  return fallback;
}

function toHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return `#${clamp(r).toString(16).padStart(2, '0')}${clamp(g)
    .toString(16)
    .padStart(2, '0')}${clamp(b).toString(16).padStart(2, '0')}`.toUpperCase();
}

export function mixHex(hexA: string, hexB: string, ratioB: number): string {
  const t = Math.max(0, Math.min(1, ratioB));
  const [ar, ag, ab] = parseHex(hexA);
  const [br, bg, bb] = parseHex(hexB);
  return toHex(ar + (br - ar) * t, ag + (bg - ag) * t, ab + (bb - ab) * t);
}

function hexAlpha(hex: string, alpha: number): string {
  const [r, g, b] = parseHex(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function getRelativeLuminance(hex: string): number {
  const [r, g, b] = parseHex(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function isDarkColor(hex: string): boolean {
  return getRelativeLuminance(hex) < 0.36;
}

function getContrastRatio(hexA: string, hexB: string): number {
  const la = getRelativeLuminance(hexA);
  const lb = getRelativeLuminance(hexB);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

export function pickReadableTextOn(bgHex: string): string {
  return getContrastRatio(bgHex, '#FFFFFF') >=
    getContrastRatio(bgHex, '#141210')
    ? '#FFFFFF'
    : '#141210';
}

function ensureReadableAccentInk(accentHex: string, surfaceHex: string): string {
  if (getContrastRatio(accentHex, surfaceHex) >= 4.2) {
    return accentHex;
  }
  const darkSurface = isDarkColor(surfaceHex);
  const target = darkSurface ? '#FFFFFF' : '#141210';
  for (let step = 1; step <= 8; step++) {
    const candidate = mixHex(accentHex, target, step * 0.1);
    if (getContrastRatio(candidate, surfaceHex) >= 4.2) {
      return candidate;
    }
  }
  return mixHex(accentHex, target, 0.72);
}

const STUDIO_VAR_NAMES = [
  '--st-desk-bg',
  '--st-desk-glow-a',
  '--st-desk-glow-b',
  '--st-desk-line',
  '--st-bar-bg',
  '--st-bar-bg-alpha',
  '--st-header-bg-alpha',
  '--st-surface',
  '--st-surface-alpha',
  '--st-surface-alt',
  '--st-surface-hover',
  '--st-input-bg',
  '--st-border',
  '--st-border-hover',
  '--st-text',
  '--st-text-soft',
  '--st-text-muted',
  '--st-placeholder',
  '--st-accent',
  '--st-accent-hover',
  '--st-accent-ink',
  '--st-accent-on',
  '--st-accent-soft',
  '--st-danger-ink',
];

export function applyStudioThemeToDocument(theme: StudioTheme): void {
  const root = document.documentElement;
  if (theme.id === CLASSIC_LIGHT_THEME_ID) {
    root.classList.remove('studio-themed', 'studio-dark');
    for (const name of STUDIO_VAR_NAMES) {
      root.style.removeProperty(name);
    }
    updateThemeColorMeta('#FCD116');
    return;
  }

  const p = theme.palette;
  const dark = isDarkColor(p.surface);
  const surfaceHover = dark
    ? mixHex(p.surfaceAlt, '#FFFFFF', 0.08)
    : mixHex(p.surfaceAlt, '#000000', 0.06);
  const inputBg = dark
    ? mixHex(p.surface, '#000000', 0.22)
    : mixHex(p.surface, '#FFFFFF', 0.55);
  const borderHover = dark
    ? mixHex(p.border, '#FFFFFF', 0.24)
    : mixHex(p.border, '#000000', 0.22);
  const textSoft = mixHex(p.text, p.surface, 0.18);
  const textMuted = mixHex(p.text, p.surface, 0.36);
  const placeholder = mixHex(p.text, p.surface, 0.5);
  const accentHover = isDarkColor(p.accent)
    ? mixHex(p.accent, '#FFFFFF', 0.12)
    : mixHex(p.accent, '#000000', 0.14);
  const accentInk = ensureReadableAccentInk(p.accent, p.surface);
  const accentOn = pickReadableTextOn(p.accent);
  const accentSoft = hexAlpha(p.accent, dark ? 0.22 : 0.12);
  const dangerInk = dark ? '#FCA5A5' : '#991B1B';

  root.style.setProperty('--st-desk-bg', p.deskBg);
  root.style.setProperty(
    '--st-desk-glow-a',
    dark ? hexAlpha(mixHex(p.deskBg, '#FFFFFF', 0.16), 0.38) : hexAlpha('#FFFFFF', 0.5)
  );
  root.style.setProperty(
    '--st-desk-glow-b',
    dark ? hexAlpha('#000000', 0.58) : hexAlpha(mixHex(p.deskBg, '#000000', 0.2), 0.35)
  );
  root.style.setProperty(
    '--st-desk-line',
    dark ? hexAlpha('#FFFFFF', 0.025) : hexAlpha('#000000', 0.024)
  );
  root.style.setProperty('--st-bar-bg', p.barBg);
  root.style.setProperty('--st-bar-bg-alpha', hexAlpha(p.barBg, 0.95));
  root.style.setProperty('--st-header-bg-alpha', hexAlpha(p.barBg, 0.92));
  root.style.setProperty('--st-surface', p.surface);
  root.style.setProperty('--st-surface-alpha', hexAlpha(p.surface, 0.94));
  root.style.setProperty('--st-surface-alt', p.surfaceAlt);
  root.style.setProperty('--st-surface-hover', surfaceHover);
  root.style.setProperty('--st-input-bg', inputBg);
  root.style.setProperty('--st-border', p.border);
  root.style.setProperty('--st-border-hover', borderHover);
  root.style.setProperty('--st-text', p.text);
  root.style.setProperty('--st-text-soft', textSoft);
  root.style.setProperty('--st-text-muted', textMuted);
  root.style.setProperty('--st-placeholder', placeholder);
  root.style.setProperty('--st-accent', p.accent);
  root.style.setProperty('--st-accent-hover', accentHover);
  root.style.setProperty('--st-accent-ink', accentInk);
  root.style.setProperty('--st-accent-on', accentOn);
  root.style.setProperty('--st-accent-soft', accentSoft);
  root.style.setProperty('--st-danger-ink', dangerInk);

  root.classList.add('studio-themed');
  root.classList.toggle('studio-dark', dark);
  updateThemeColorMeta(p.barBg);
}

function updateThemeColorMeta(color: string) {
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', color);
  }
}

export function loadSavedCustomThemes(): StudioTheme[] {
  try {
    const raw = window.localStorage.getItem(CUSTOM_THEMES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (t): t is StudioTheme =>
          Boolean(t) &&
          typeof t.id === 'string' &&
          typeof t.name === 'string' &&
          Boolean(t.palette) &&
          typeof t.palette.deskBg === 'string' &&
          typeof t.palette.surface === 'string' &&
          typeof t.palette.accent === 'string'
      )
      .map((t) => ({
        id: t.id,
        name: t.name.slice(0, 32),
        isBuiltIn: false,
        palette: {
          deskBg: normalizeHex(t.palette.deskBg, '#E8E1D3'),
          barBg: normalizeHex(t.palette.barBg ?? t.palette.surface, '#F5F0E6'),
          surface: normalizeHex(t.palette.surface, '#FCF9F2'),
          surfaceAlt: normalizeHex(
            t.palette.surfaceAlt ?? t.palette.deskBg,
            '#EAE2D3'
          ),
          border: normalizeHex(t.palette.border ?? t.palette.surfaceAlt, '#D4C9B4'),
          text: normalizeHex(t.palette.text ?? '#1F1B16', '#1F1B16'),
          accent: normalizeHex(t.palette.accent, '#007A33'),
        },
      }));
  } catch {
    return [];
  }
}

export function resolveActiveTheme(
  themeId: string,
  customThemes: StudioTheme[]
): StudioTheme {
  return (
    BUILT_IN_THEMES.find((t) => t.id === themeId) ??
    customThemes.find((t) => t.id === themeId) ??
    BUILT_IN_THEMES[0]
  );
}
