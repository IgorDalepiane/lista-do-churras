/// <reference types="node" />
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BRAND = join(__dirname, '..', 'assets', 'brand');
const OUT = join(__dirname, '..', '..', '.tmp', 'brand');

const CREAM = '#F3EEE6';
const CHARCOAL = '#1F1A17';
const EMBER = '#E04F16';
const EMBER_DEEP = '#B83A0E';
const INK = '#1C1917';

type Role = 'fire' | 'fire-deep' | 'ink';
type Theme = Record<Role, string>;

const LIGHT: Theme = { fire: EMBER, 'fire-deep': EMBER_DEEP, ink: INK };
const DARK: Theme = { fire: EMBER, 'fire-deep': EMBER_DEEP, ink: CREAM };
const ON_EMBER: Theme = { fire: CREAM, 'fire-deep': '#FFE4D6', ink: INK };
const MONO: Theme = { fire: '#fff', 'fire-deep': '#fff', ink: '#fff' };

type Candidate = { id: string; name: string; idea: string; iconBg: string; iconTheme: Theme };

const CANDIDATES: Candidate[] = [
  { id: 'chama', name: 'Chama', idea: 'Flame with the check cut out of it', iconBg: CHARCOAL, iconTheme: DARK },
  { id: 'espeto', name: 'Espeto', idea: 'Skewer handle and blade form the check', iconBg: CREAM, iconTheme: LIGHT },
  { id: 'grelha', name: 'Grelha', idea: 'Grate bars as list rows, closed by the check', iconBg: EMBER, iconTheme: ON_EMBER },
];

// Adaptive icon geometry in dp on the 108 canvas: launchers show the middle 72, masks may eat down to the middle 66.
const VISIBLE = '18 18 72 72';
const SAFE = '21 21 66 66';

const MONO_TINTS = [
  { label: 'Themed icon, light', fg: '#5B2410', bg: '#FFDBCC' },
  { label: 'Themed icon, dark', fg: '#FFB596', bg: '#3A2A22' },
];

const SAFE_GUIDES = `<g fill="none" stroke="#2F80ED" stroke-width="0.5" stroke-dasharray="1.5 1.5">
<rect x="18" y="18" width="72" height="72"/><circle cx="54" cy="54" r="33"/></g>`;

function themed(svg: string, theme: Theme, extraCss = ''): string {
  const rules = Object.entries(theme).map(([role, color]) => `.${role}{fill:${color}}.s-${role}{stroke:${color}}`);
  const style = `<style id="theme">${rules.join('')}.ghost{display:none}${extraCss}</style>`;
  const out = svg.replace(/<style id="theme">[\s\S]*?<\/style>/, style);
  if (out === svg) throw new Error('mark.svg needs a <style id="theme"> block');
  return out;
}

function framed(svg: string, viewBox: string, bg?: string, overlay = ''): string {
  const backdrop = bg ? `<rect x="-200" y="-200" width="508" height="508" fill="${bg}"/>` : '';
  return svg
    .replace(/viewBox="[^"]*"/, `viewBox="${viewBox}"`)
    .replace('</style>', `</style>${backdrop}`)
    .replace(/<\/svg>\s*$/, `${overlay}</svg>`);
}

function splash(mark: string, bg: string, theme: Theme): string {
  const inner = framed(themed(mark, theme), SAFE).replace('<svg ', '<svg x="80" y="220" width="200" height="200" ');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 640"><rect width="360" height="640" fill="${bg}"/>${inner}</svg>`;
}

function render(dir: string, name: string, svg: string, width: number): string {
  const src = join(dir, `${name}.svg`);
  const png = join(dir, `${name}.png`);
  writeFileSync(src, svg);
  execFileSync('resvg', ['-w', String(width), src, png]);
  return png;
}

function magick(input: string, args: string[], output: string): string {
  execFileSync('magick', [input, ...args, output]);
  return output;
}

// resvg drops a mask nested inside another mask, so the white-on-black render becomes alpha in ImageMagick.
// The alpha PNG is the shape Android tints for themed icons.
function renderMono(dir: string, mark: string): string[] {
  const luma = render(dir, 'mono-luma', framed(themed(mark, MONO), VISIBLE, '#000'), 288);
  const alpha = magick(luma, ['-colorspace', 'gray', '-alpha', 'copy', '-fill', '#fff', '-colorize', '100'], join(dir, 'mono-alpha.png'));
  return MONO_TINTS.map((m, i) => magick(alpha, ['-fill', m.fg, '-colorize', '100', '-background', m.bg, '-flatten'], join(dir, `mono-${i}.png`)));
}

function layerIds(mark: string): string[] {
  return [...mark.matchAll(/<g id="([^"]+)" class="layer/g)].map((m) => m[1]);
}

type Shape = 'square' | 'circle' | 'squircle' | 'rounded';
type Tile = { href: string; w: number; h: number; label: string; shape?: Shape };
type Section = { title: string; subtitle: string; tiles: Tile[] };

function squirclePath(x: number, y: number, s: number): string {
  const n = 5;
  const pts: string[] = [];
  for (let i = 0; i < 160; i++) {
    const a = (i / 160) * 2 * Math.PI;
    const px = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** (2 / n);
    const py = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** (2 / n);
    pts.push(`${(x + (s / 2) * (1 + px)).toFixed(2)} ${(y + (s / 2) * (1 + py)).toFixed(2)}`);
  }
  return `M${pts.join(' L')} Z`;
}

function clipFor(shape: Shape, x: number, y: number, w: number, h: number): string {
  if (shape === 'circle') return `<circle cx="${x + w / 2}" cy="${y + h / 2}" r="${w / 2}"/>`;
  if (shape === 'squircle') return `<path d="${squirclePath(x, y, w)}"/>`;
  if (shape === 'rounded') return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * 0.18}"/>`;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`;
}

const FONT = `font-family="Helvetica Neue, Helvetica, Arial, sans-serif"`;

// Sections stack vertically, or sit side by side as columns; tiles flow left to right inside each section.
function renderSheet(out: string, sections: Section[], width: number, columns: boolean): void {
  const pad = 36;
  const gap = 28;
  const colW = columns ? (width - pad) / sections.length : width;
  let body = '';
  let bottom = 0;
  sections.forEach((sec, si) => {
    const left = columns ? pad + si * colW : pad;
    const right = columns ? left + colW - pad : width - pad;
    let y = columns ? pad : bottom + pad;
    body += `<text x="${left}" y="${y + 28}" ${FONT} font-size="30" font-weight="700" fill="${INK}">${sec.title}</text>`;
    body += `<text x="${left}" y="${y + 58}" ${FONT} font-size="18" fill="#7A7168">${sec.subtitle}</text>`;
    y += 84;
    let x = left;
    let rowH = 0;
    for (const t of sec.tiles) {
      if (x + t.w > right && x > left) {
        x = left;
        y += rowH + gap + 30;
        rowH = 0;
      }
      const id = `clip${si}-${x}-${y}`;
      body += `<clipPath id="${id}">${clipFor(t.shape ?? 'square', x, y, t.w, t.h)}</clipPath>`;
      body += `<image href="${t.href}" x="${x}" y="${y}" width="${t.w}" height="${t.h}" clip-path="url(#${id})"/>`;
      body += `<text x="${x}" y="${y + t.h + 20}" ${FONT} font-size="15" fill="#7A7168">${t.label}</text>`;
      x += t.w + gap;
      rowH = Math.max(rowH, t.h);
    }
    bottom = Math.max(bottom, y + rowH + 30);
  });
  const height = bottom + pad;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"><rect width="${width}" height="${height}" fill="#FAF8F5"/>${body}</svg>`;
  writeFileSync(out.replace(/\.png$/, '.svg'), svg);
  execFileSync('resvg', ['-w', String(width), out.replace(/\.png$/, '.svg'), out]);
  console.log(`build-brand: ${out}`);
}

type Renders = { icon512: string; icon48: string; icon48x4: string; safe: string; mono: string[]; splashLight: string; splashDark: string };

function buildCandidate(c: Candidate): Renders {
  const mark = readFileSync(join(BRAND, c.id, 'mark.svg'), 'utf8');
  const dir = join(OUT, c.id);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });

  const icon = themed(mark, c.iconTheme);
  const icon48 = render(dir, 'icon-48', framed(icon, VISIBLE, c.iconBg), 48);
  const r: Renders = {
    icon512: render(dir, 'icon-512', framed(icon, VISIBLE, c.iconBg), 512),
    icon48,
    icon48x4: magick(icon48, ['-filter', 'point', '-resize', '400%'], join(dir, 'icon-48-x4.png')),
    safe: render(dir, 'safe-zone', framed(icon, '0 0 108 108', c.iconBg, SAFE_GUIDES), 324),
    mono: renderMono(dir, mark),
    splashLight: render(dir, 'splash-light', splash(mark, CREAM, LIGHT), 360),
    splashDark: render(dir, 'splash-dark', splash(mark, CHARCOAL, DARK), 360),
  };
  const layers = layerIds(mark).map((id) => ({
    href: render(dir, `layer-${id}`, framed(themed(mark, LIGHT, `.layer{display:none}#${id}{display:inline}`), SAFE, CREAM), 180),
    w: 150,
    h: 150,
    label: `Layer #${id}`,
  }));

  renderSheet(join(OUT, `${c.id}-sheet.png`), [
    {
      title: c.name,
      subtitle: c.idea,
      tiles: [
        { href: r.icon512, w: 360, h: 360, label: 'Launcher icon, 512 px source' },
        { href: r.icon512, w: 240, h: 240, shape: 'circle', label: 'Adaptive, circle mask' },
        { href: r.icon512, w: 240, h: 240, shape: 'squircle', label: 'Adaptive, squircle mask' },
        { href: r.safe, w: 240, h: 240, label: 'Safe zone: 72 visible, 66 circle' },
        { href: r.icon48, w: 48, h: 48, label: '48 px' },
        { href: r.icon48x4, w: 192, h: 192, label: '48 px, zoomed 4x' },
        ...MONO_TINTS.map((m, i): Tile => ({ href: r.mono[i], w: 192, h: 192, shape: 'circle', label: m.label })),
        { href: r.splashLight, w: 216, h: 384, shape: 'rounded', label: 'Splash, light' },
        { href: r.splashDark, w: 216, h: 384, shape: 'rounded', label: 'Splash, dark' },
        ...layers,
      ],
    },
  ], 1680, false);
  return r;
}

const only = process.argv.slice(2);
const unknown = only.filter((id) => !CANDIDATES.some((c) => c.id === id));
if (unknown.length) throw new Error(`unknown candidate: ${unknown.join(', ')}`);
const chosen = only.length ? CANDIDATES.filter((c) => only.includes(c.id)) : CANDIDATES;
mkdirSync(OUT, { recursive: true });
const built = chosen.map((c) => ({ c, r: buildCandidate(c) }));
if (chosen.length === CANDIDATES.length) {
  renderSheet(
    join(OUT, 'candidates.png'),
    built.map(({ c, r }) => ({
      title: c.name,
      subtitle: c.idea,
      tiles: [
        { href: r.icon512, w: 300, h: 300, shape: 'squircle', label: 'Launcher icon' },
        { href: r.icon512, w: 120, h: 120, shape: 'circle', label: 'Circle mask' },
        { href: r.icon48, w: 48, h: 48, label: '48 px' },
        { href: r.mono[0], w: 120, h: 120, shape: 'circle', label: 'Monochrome' },
        { href: r.splashLight, w: 150, h: 266, shape: 'rounded', label: 'Splash, light' },
        { href: r.splashDark, w: 150, h: 266, shape: 'rounded', label: 'Splash, dark' },
      ],
    })),
    1236,
    true,
  );
}
