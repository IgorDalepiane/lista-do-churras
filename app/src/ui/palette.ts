export const VISIONS = ['padrao', 'vermelhoVerde', 'azulAmarelo'] as const;
export type Vision = (typeof VISIONS)[number];

export const VISION_COLORS: Record<Vision, { accent: string; accentSoft: string; ok: string }> = {
  padrao: { accent: '#E04F16', accentSoft: '#FFE4D6', ok: '#2A9D8F' },
  vermelhoVerde: { accent: '#C2410C', accentSoft: '#FFE4D6', ok: '#0072B2' },
  azulAmarelo: { accent: '#C8102E', accentSoft: '#FBE3E6', ok: '#00796B' },
};

const BASE = {
  bg: '#F3EEE6',
  card: '#FFFFFF',
  ink: '#1C1917',
  muted: '#7A7168',
  line: '#E6DED3',
  navy: '#243044',
  ctaOff: '#C9C1B6',
};

export const colorsFor = (v: Vision) => ({ ...BASE, ...VISION_COLORS[v] });

export function parseVision(raw: string | null): Vision {
  return VISIONS.find((v) => v === raw) ?? 'padrao';
}
