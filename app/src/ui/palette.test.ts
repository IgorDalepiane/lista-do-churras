import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseVision, VISION_COLORS, VISIONS, type Vision } from './palette';

type Rgb = readonly [number, number, number];
type Matrix = readonly [Rgb, Rgb, Rgb];
type Deficiency = 'protan' | 'deutan' | 'tritan';

// Machado, Oliveira & Fernandes (2009), severity 1.0, applied in linear sRGB.
const MACHADO: Record<Deficiency, Matrix> = {
  protan: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deutan: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  tritan: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
};

const SRGB_TO_XYZ: Matrix = [
  [0.4124564, 0.3575761, 0.1804375],
  [0.2126729, 0.7151522, 0.072175],
  [0.0193339, 0.119192, 0.9503041],
];
const D65: Rgb = [0.95047, 1, 1.08883];

const dot = (row: Rgb, v: Rgb) => row[0] * v[0] + row[1] * v[1] + row[2] * v[2];
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

function linearRgb(hex: string): Rgb {
  const n = Number.parseInt(hex.slice(1), 16);
  return [toLinear(((n >> 16) & 255) / 255), toLinear(((n >> 8) & 255) / 255), toLinear((n & 255) / 255)];
}

function simulate(d: Deficiency, rgb: Rgb): Rgb {
  const m = MACHADO[d];
  return [clamp(dot(m[0], rgb)), clamp(dot(m[1], rgb)), clamp(dot(m[2], rgb))];
}

function lab(rgb: Rgb): Rgb {
  const f = (t: number) => (t > (6 / 29) ** 3 ? Math.cbrt(t) : t / (3 * (6 / 29) ** 2) + 4 / 29);
  const [fx, fy, fz] = [0, 1, 2].map((i) => f(dot(SRGB_TO_XYZ[i], rgb) / D65[i]));
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

function separation(v: Vision, d: Deficiency): number {
  const [a, b] = [VISION_COLORS[v].accent, VISION_COLORS[v].ok].map((hex) => lab(simulate(d, linearRgb(hex))));
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

function contrastOnWhite(hex: string): number {
  return 1.05 / (dot([0.2126, 0.7152, 0.0722], linearRgb(hex)) + 0.05);
}

const MIN_SEPARATION = 80;
const MIN_CONTRAST = 4.5;
const ROLES = ['accent', 'ok'] as const;

const TARGETS: readonly [Vision, readonly Deficiency[]][] = [
  ['vermelhoVerde', ['protan', 'deutan']],
  ['azulAmarelo', ['tritan']],
];

for (const [vision, deficiencies] of TARGETS) {
  for (const d of deficiencies) {
    test(`${vision}: destaque e confirmação seguem distintos para quem tem ${d}`, () => {
      const e = separation(vision, d);
      assert.ok(e >= MIN_SEPARATION, `${vision} accent and ok are ΔE ${e.toFixed(1)} apart under ${d}; move them apart in VISION_COLORS (need ${MIN_SEPARATION})`);
    });
  }

  test(`${vision}: destaque e confirmação leem sobre o cartão branco (WCAG AA)`, () => {
    for (const role of ROLES) {
      const ratio = contrastOnWhite(VISION_COLORS[vision][role]);
      assert.ok(ratio >= MIN_CONTRAST, `${vision}.${role} has contrast ${ratio.toFixed(2)} on #FFFFFF; darken it to reach ${MIN_CONTRAST}`);
    }
  });
}

test('vermelhoVerde separa as cores melhor que o padrão para protan e deutan', () => {
  for (const d of ['protan', 'deutan'] as const) {
    const [mode, base] = [separation('vermelhoVerde', d), separation('padrao', d)];
    assert.ok(mode > base, `under ${d} vermelhoVerde gives ΔE ${mode.toFixed(1)} vs padrao ${base.toFixed(1)}; the mode must beat the default it replaces`);
  }
});

test('azulAmarelo ganha do padrão no contraste, já que o padrão separa bem as cores para tritan', () => {
  const base = separation('padrao', 'tritan');
  assert.ok(base >= MIN_SEPARATION, `padrao is now ΔE ${base.toFixed(1)} under tritan; azulAmarelo must also beat it on separation`);
  for (const role of ROLES) {
    const [mode, def] = [contrastOnWhite(VISION_COLORS.azulAmarelo[role]), contrastOnWhite(VISION_COLORS.padrao[role])];
    assert.ok(mode > def, `azulAmarelo.${role} contrast ${mode.toFixed(2)} does not beat padrao ${def.toFixed(2)}; contrast is why the mode exists`);
  }
});

test('valor salvo desconhecido volta para o padrão', () => {
  for (const v of VISIONS) assert.equal(parseVision(v), v);
  for (const raw of [null, '', 'protanopia']) assert.equal(parseVision(raw), 'padrao');
});
