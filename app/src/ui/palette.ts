export const VISIONS = ['padrao', 'vermelhoVerde', 'azulAmarelo'] as const;
export type Vision = (typeof VISIONS)[number];

export const VISION_COLORS: Record<Vision, { accent: string; accentSoft: string; ok: string }> = {
  padrao: { accent: '#E04F16', accentSoft: '#FFE4D6', ok: '#2A9D8F' },
  vermelhoVerde: { accent: '#C2410C', accentSoft: '#FFE4D6', ok: '#0072B2' },
  azulAmarelo: { accent: '#C8102E', accentSoft: '#FBE3E6', ok: '#00796B' },
};

export function parseVision(raw: string | null): Vision {
  return VISIONS.find((v) => v === raw) ?? 'padrao';
}
