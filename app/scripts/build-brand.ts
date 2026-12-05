/// <reference types="node" />
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import splash from '../assets/brand/splash.json';

const APP = join(__dirname, '..');
const OUT = join(APP, '..', '.tmp', 'brand');
const MARK = join(APP, 'assets', 'brand', 'chama', 'mark.svg');

const CREAM = splash.background.light;
const CHARCOAL = splash.background.dark;
const EMBER = '#E04F16';
const EMBER_DEEP = '#B83A0E';
const INK = '#1C1917';

type Role = 'fire' | 'fire-deep' | 'ink';
type Theme = Record<Role, string>;

const LIGHT: Theme = { fire: EMBER, 'fire-deep': EMBER_DEEP, ink: INK };
const DARK: Theme = { fire: EMBER, 'fire-deep': EMBER_DEEP, ink: CREAM };
const MONO: Theme = { fire: '#fff', 'fire-deep': '#fff', ink: '#fff' };

const ICON_BG = CHARCOAL;
const ICON_THEME = DARK;

// Adaptive icon geometry in dp on the 108 canvas: launchers show the middle 72, masks may eat down to the middle 66.
const ADAPTIVE = '0 0 108 108';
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

function onlyLayer(mark: string, id: string, theme: Theme): string {
  return framed(themed(mark, theme, `.layer{display:none}#${id}{display:inline}`), SAFE);
}

function render(png: string, svg: string, width: number): string {
  const src = join(OUT, 'src', `${relative(OUT, png).replace(/[/\\]/g, '_').replace(/\.png$/, '')}.svg`);
  mkdirSync(dirname(src), { recursive: true });
  mkdirSync(dirname(png), { recursive: true });
  writeFileSync(src, svg);
  execFileSync('resvg', ['-w', String(width), src, png]);
  return png;
}

// Without the date chunks a rerun writes byte-identical files, so git sees no change.
function magick(inputs: string[], args: string[], output: string): string {
  execFileSync('magick', [...inputs, ...args, '-define', 'png:exclude-chunks=date,time', output]);
  return output;
}

// resvg drops a mask nested inside another mask, so the white-on-black render becomes alpha in ImageMagick.
// The alpha PNG is the shape Android tints for themed icons.
function renderMono(png: string, mark: string, viewBox: string, width: number): string {
  const luma = render(png.replace(/\.png$/, '.luma.png'), framed(themed(mark, MONO), viewBox, '#000'), width);
  magick([luma], ['-colorspace', 'gray', '-alpha', 'copy', '-fill', '#fff', '-colorize', '100'], png);
  rmSync(luma);
  return png;
}

/** Layers of the splash mark for the launch animation, each on the same canvas as splash-icon.png. The check is white so the app can tint it. */
const SPLASH_LAYERS = ['embers', 'tongues', 'check'] as const;

/** Writes every brand file the app ships, under `root` laid out like app/assets. */
function exportAssets(mark: string, root: string): void {
  const icon = themed(mark, ICON_THEME);
  const solid = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108"><rect width="108" height="108" fill="${ICON_BG}"/></svg>`;
  render(join(root, 'icon.png'), framed(icon, VISIBLE, ICON_BG), 1024);
  render(join(root, 'favicon.png'), framed(icon, VISIBLE, ICON_BG), 192);
  render(join(root, 'android-icon-foreground.png'), framed(icon, ADAPTIVE), 1024);
  render(join(root, 'android-icon-background.png'), solid, 1024);
  renderMono(join(root, 'android-icon-monochrome.png'), mark, ADAPTIVE, 1024);
  render(join(root, 'splash-icon.png'), framed(themed(mark, LIGHT), SAFE), 1024);
  render(join(root, 'splash-icon-dark.png'), framed(themed(mark, DARK), SAFE), 1024);
  for (const id of SPLASH_LAYERS) {
    render(join(root, 'splash', `${id}.png`), onlyLayer(mark, id, id === 'check' ? MONO : LIGHT), splash.markDp * 4);
  }
}

type Shape = 'square' | 'circle' | 'squircle' | 'rounded';
type Tile = { href: string; w: number; h: number; label: string; shape?: Shape };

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
function renderSheet(out: string, title: string, subtitle: string, tiles: Tile[], width: number): void {
  const pad = 36;
  const gap = 28;
  const right = width - pad;
  let body = `<text x="${pad}" y="${pad + 28}" ${FONT} font-size="30" font-weight="700" fill="${INK}">${title}</text>`;
  body += `<text x="${pad}" y="${pad + 58}" ${FONT} font-size="18" fill="#7A7168">${subtitle}</text>`;
  let y = pad + 84;
  let x = pad;
  let rowH = 0;
  tiles.forEach((t, i) => {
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
  const height = y + rowH + 30 + pad;
  render(out, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"><rect width="${width}" height="${height}" fill="#FAF8F5"/>${body}</svg>`, width);
  console.log(`build-brand: ${out}`);
}

const image = (href: string, x: number, y: number, w: number, h = w) => `<image href="${href}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;

/** Previews the files under `root` the way launchers and Android 12+ show them, so the sheet proves what ships. */
function buildSheet(root: string): void {
  const dir = join(OUT, 'preview');
  rmSync(dir, { recursive: true, force: true });
  const a = (file: string) => join(root, file);
  const svg = (viewBox: string, body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${body}</svg>`;
  const layered = image(a('android-icon-background.png'), 0, 0, 108) + image(a('android-icon-foreground.png'), 0, 0, 108);

  const adaptive = render(join(dir, 'adaptive.png'), svg(VISIBLE, layered), 512);
  const adaptive48 = magick([adaptive], ['-resize', '48x48'], join(dir, 'adaptive-48.png'));
  const zoomed = magick([adaptive48], ['-filter', 'point', '-resize', '400%'], join(dir, 'adaptive-48-x4.png'));
  const safe = render(join(dir, 'safe-zone.png'), svg(ADAPTIVE, layered + SAFE_GUIDES), 324);
  const monoAlpha = render(join(dir, 'mono-alpha.png'), svg(VISIBLE, image(a('android-icon-monochrome.png'), 0, 0, 108)), 288);
  const mono = MONO_TINTS.map((m, i) =>
    magick([monoAlpha], ['-fill', m.fg, '-colorize', '100', '-background', m.bg, '-flatten'], join(dir, `mono-${i}.png`)),
  );
  const [w, h, s] = [412, 915, splash.markDp];
  const phone = (bg: string, body: string) => svg(`0 0 ${w} ${h}`, `<rect width="${w}" height="${h}" fill="${bg}"/>${body}`);
  const centered = (href: string) => image(href, (w - s) / 2, (h - s) / 2, s);
  const splashLight = render(join(dir, 'splash-light.png'), phone(CREAM, centered(a('splash-icon.png'))), 360);
  const splashDark = render(join(dir, 'splash-dark.png'), phone(CHARCOAL, centered(a('splash-icon-dark.png'))), 360);
  const layers = SPLASH_LAYERS.map(
    (id): Tile => ({
      href: render(join(dir, `layer-${id}.png`), svg('0 0 1 1', `<rect width="1" height="1" fill="${CHARCOAL}"/>${image(a(`splash/${id}.png`), 0, 0, 1)}`), 180),
      w: 150,
      h: 150,
      label: `splash/${id}.png`,
    }),
  );

  renderSheet(
    join(OUT, 'chama-sheet.png'),
    'Chama',
    `Flame with the check cut out of it. Rendered from ${relative(join(APP, '..'), root)}.`,
    [
      { href: a('icon.png'), w: 360, h: 360, label: 'icon.png, full bleed' },
      { href: adaptive, w: 240, h: 240, shape: 'circle', label: 'Adaptive, circle mask' },
      { href: adaptive, w: 240, h: 240, shape: 'squircle', label: 'Adaptive, squircle mask' },
      { href: safe, w: 240, h: 240, label: 'Safe zone: 72 visible, 66 circle' },
      { href: adaptive48, w: 48, h: 48, label: '48 px' },
      { href: zoomed, w: 192, h: 192, label: '48 px, zoomed 4x' },
      ...MONO_TINTS.map((m, i): Tile => ({ href: mono[i], w: 192, h: 192, shape: 'circle', label: m.label })),
      { href: a('favicon.png'), w: 64, h: 64, label: 'favicon.png' },
      { href: splashLight, w: 216, h: 480, shape: 'rounded', label: 'Splash, light' },
      { href: splashDark, w: 216, h: 480, shape: 'rounded', label: 'Splash, dark' },
      ...layers,
    ],
    1680,
  );
}

const MODES = { sheet: join(OUT, 'assets'), export: join(APP, 'assets') } as const;
const mode = process.argv[2] ?? 'sheet';
if (!(mode in MODES)) throw new Error(`usage: build-brand.ts [${Object.keys(MODES).join('|')}]`);
const root = MODES[mode as keyof typeof MODES];
exportAssets(readFileSync(MARK, 'utf8'), root);
buildSheet(root);
