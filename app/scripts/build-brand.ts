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
const MONO: Theme = { fire: '#fff', 'fire-deep': '#fff', ink: '#fff' };

const MARK = join(BRAND, 'chama', 'mark.svg');
const ICON_BG = CHARCOAL;
const ICON_THEME = DARK;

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
type Sheet = { title: string; subtitle: string; tiles: Tile[] };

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

// Tiles flow left to right and wrap.
function renderSheet(out: string, sheet: Sheet, width: number): void {
  const pad = 36;
  const gap = 28;
  const right = width - pad;
  let body = `<text x="${pad}" y="${pad + 28}" ${FONT} font-size="30" font-weight="700" fill="${INK}">${sheet.title}</text>`;
  body += `<text x="${pad}" y="${pad + 58}" ${FONT} font-size="18" fill="#7A7168">${sheet.subtitle}</text>`;
  let y = pad + 84;
  let x = pad;
  let rowH = 0;
  sheet.tiles.forEach((t, i) => {
    if (x + t.w > right && x > pad) {
      x = pad;
      y += rowH + gap + 30;
      rowH = 0;
    }
    body += `<clipPath id="clip${i}">${clipFor(t.shape ?? 'square', x, y, t.w, t.h)}</clipPath>`;
    body += `<image href="${t.href}" x="${x}" y="${y}" width="${t.w}" height="${t.h}" clip-path="url(#clip${i})"/>`;
    body += `<text x="${x}" y="${y + t.h + 20}" ${FONT} font-size="15" fill="#7A7168">${t.label}</text>`;
    x += t.w + gap;
    rowH = Math.max(rowH, t.h);
  });
  const bottom = y + rowH + 30;
  const height = bottom + pad;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"><rect width="${width}" height="${height}" fill="#FAF8F5"/>${body}</svg>`;
  writeFileSync(out.replace(/\.png$/, '.svg'), svg);
  execFileSync('resvg', ['-w', String(width), out.replace(/\.png$/, '.svg'), out]);
  console.log(`build-brand: ${out}`);
}

function buildSheet(): void {
  const mark = readFileSync(MARK, 'utf8');
  const dir = join(OUT, 'chama');
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });

  const icon = themed(mark, ICON_THEME);
  const icon512 = render(dir, 'icon-512', framed(icon, VISIBLE, ICON_BG), 512);
  const icon48 = render(dir, 'icon-48', framed(icon, VISIBLE, ICON_BG), 48);
  const icon48x4 = magick(icon48, ['-filter', 'point', '-resize', '400%'], join(dir, 'icon-48-x4.png'));
  const safe = render(dir, 'safe-zone', framed(icon, '0 0 108 108', ICON_BG, SAFE_GUIDES), 324);
  const mono = renderMono(dir, mark);
  const splashLight = render(dir, 'splash-light', splash(mark, CREAM, LIGHT), 360);
  const splashDark = render(dir, 'splash-dark', splash(mark, CHARCOAL, DARK), 360);
  const layers = layerIds(mark).map((id): Tile => ({
    href: render(dir, `layer-${id}`, framed(themed(mark, LIGHT, `.layer{display:none}#${id}{display:inline}`), SAFE, CREAM), 180),
    w: 150,
    h: 150,
    label: `Layer #${id}`,
  }));

  renderSheet(join(OUT, 'chama-sheet.png'), {
      title: 'Chama',
      subtitle: 'Flame with the check cut out of it',
      tiles: [
        { href: icon512, w: 360, h: 360, label: 'Launcher icon, 512 px source' },
        { href: icon512, w: 240, h: 240, shape: 'circle', label: 'Adaptive, circle mask' },
        { href: icon512, w: 240, h: 240, shape: 'squircle', label: 'Adaptive, squircle mask' },
        { href: safe, w: 240, h: 240, label: 'Safe zone: 72 visible, 66 circle' },
        { href: icon48, w: 48, h: 48, label: '48 px' },
        { href: icon48x4, w: 192, h: 192, label: '48 px, zoomed 4x' },
        ...MONO_TINTS.map((m, i): Tile => ({ href: mono[i], w: 192, h: 192, shape: 'circle', label: m.label })),
        { href: splashLight, w: 216, h: 384, shape: 'rounded', label: 'Splash, light' },
        { href: splashDark, w: 216, h: 384, shape: 'rounded', label: 'Splash, dark' },
        ...layers,
      ],
  }, 1680);
}

mkdirSync(OUT, { recursive: true });
buildSheet();
