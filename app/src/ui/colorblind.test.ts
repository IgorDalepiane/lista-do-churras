import assert from 'node:assert/strict';
import { test } from 'node:test';
import { C } from './theme';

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

function separation(d: Deficiency, x: string, y: string): number {
  const [a, b] = [x, y].map((hex) => lab(simulate(d, linearRgb(hex))));
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

// Android and iOS ship color correction, so the app keeps one palette. It must still work for the
// colorblind users who never turn that on: ok (done, bought) must not collapse into the accent orange.
const MIN_SEPARATION = 40;

for (const d of ['protan', 'deutan', 'tritan'] as const) {
  test(`destaque e confirmação seguem distintos para quem tem ${d}`, () => {
    const e = separation(d, C.accent, C.ok);
    assert.ok(e >= MIN_SEPARATION, `C.accent and C.ok are ΔE ${e.toFixed(1)} apart under ${d}; pick an ok that differs from the accent in lightness or blue (need ${MIN_SEPARATION})`);
  });
}
