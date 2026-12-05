/// <reference types="node" />
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import splash from '../assets/brand/splash.json';

const APP = join(__dirname, '..');
const RAW = join(APP, '..', '.tmp', 'store', 'raw');
const WORK = join(APP, '..', '.tmp', 'store', 'svg');
const IMAGES = join(APP, 'fastlane', 'metadata', 'android', 'pt-BR', 'images');

const CHARCOAL = splash.background.dark;
const CREAM = splash.background.light;
const EMBER = '#E04F16';
const SOFT = '#B9AEA3';
const FONT = `font-family="Avenir Next" font-weight="800"`;
const BODY = `font-family="Avenir Next" font-weight="500"`;

// A caption marks its highlighted word with *asterisks* and breaks lines with \n.
type Slide = { raw: string; slug: string; title: string; sub: string };

const SLIDES: Slide[] = [
  { raw: '09-lista', slug: 'lista', title: 'Saiba quantos *kg*\nde carne comprar', sub: 'Carne, carvão, bebida e mesa numa lista só' },
  { raw: '02-cortes', slug: 'cortes', title: 'Escolha os *cortes*\nda grelha', sub: 'Boi, porco e frango' },
  { raw: '05-fome', slug: 'fome', title: 'Conte a *fome*\nde cada um', sub: 'Homens, mulheres e crianças' },
  { raw: '06-fogo', slug: 'fogo', title: 'Mais horas de *fogo*,\nmais carne', sub: 'Do almoço até a virada' },
  { raw: '12-churrascos', slug: 'churrascos', title: 'Salve seus\n*churrascos*', sub: 'Volte à lista quando quiser' },
  { raw: '13-detalhe', slug: 'compras', title: 'Marque o que\njá *comprou*', sub: 'E ajuste qualquer quantidade' },
  { raw: '16-receitas', slug: 'receitas', title: 'Guias e *receitas*\nde churrasco', sub: 'Para mandar bem na grelha' },
];

const [SCREEN_W, SCREEN_H] = [1344, 2992];

function escape(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function caption(text: string, x: number, y: number, size: number, fill: string): string {
  return text
    .split('\n')
    .map((line, i) => {
      const spans = line
        .split('*')
        .map((part, k) => (k % 2 ? `<tspan fill="${EMBER}">${escape(part)}</tspan>` : escape(part)))
        .join('');
      return `<text x="${x}" y="${y + i * size * 1.1}" ${FONT} font-size="${size}" letter-spacing="-1" fill="${fill}" text-anchor="middle">${spans}</text>`;
    })
    .join('');
}

function phone(href: string, x: number, y: number, screenW: number): string {
  const screenH = (screenW * SCREEN_H) / SCREEN_W;
  const bezel = screenW * 0.028;
  const r = screenW * 0.11;
  const [w, h] = [screenW + bezel * 2, screenH + bezel * 2];
  return `<g filter="url(#shadow)">
<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r + bezel}" fill="#0B0908"/>
<rect x="${x + 1.5}" y="${y + 1.5}" width="${w - 3}" height="${h - 3}" rx="${r + bezel - 1.5}" fill="none" stroke="#4A403A" stroke-width="3"/></g>
<clipPath id="screen"><rect x="${x + bezel}" y="${y + bezel}" width="${screenW}" height="${screenH}" rx="${r}"/></clipPath>
<image href="${href}" x="${x + bezel}" y="${y + bezel}" width="${screenW}" height="${screenH}" clip-path="url(#screen)" preserveAspectRatio="none"/>
<circle cx="${x + w / 2}" cy="${y + bezel + screenW * 0.045}" r="${screenW * 0.016}" fill="#0B0908"/>`;
}

const defs = (cx: number, cy: number, r: number) => `<defs>
<radialGradient id="glow" cx="${cx}" cy="${cy}" r="${r}"><stop offset="0" stop-color="${EMBER}" stop-opacity="0.6"/><stop offset="0.5" stop-color="${EMBER}" stop-opacity="0.14"/><stop offset="1" stop-color="${EMBER}" stop-opacity="0"/></radialGradient>
<filter id="shadow" x="-30%" y="-20%" width="160%" height="140%"><feDropShadow dx="0" dy="40" stdDeviation="50" flood-color="#000" flood-opacity="0.55"/></filter>
</defs>`;

function slideSvg(s: Slide): string {
  const [W, H] = [1440, 2560];
  const screenW = 860;
  const phoneW = screenW * 1.056;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${defs(0.5, 0.66, 0.6)}
<rect width="${W}" height="${H}" fill="${CHARCOAL}"/>
<rect width="${W}" height="${H}" fill="url(#glow)"/>
${caption(s.title, W / 2, 250, 116, CREAM)}
<text x="${W / 2}" y="${250 + 116 * 1.1 + 110}" ${BODY} font-size="54" fill="${SOFT}" text-anchor="middle">${escape(s.sub)}</text>
${phone(join(RAW, `${s.raw}.png`), (W - phoneW) / 2, 620, screenW)}
</svg>`;
}

function featureSvg(): string {
  const [W, H] = [1024, 500];
  const screenW = 330;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${defs(0.78, 0.7, 0.75)}
<rect width="${W}" height="${H}" fill="${CHARCOAL}"/>
<rect width="${W}" height="${H}" fill="url(#glow)"/>
<image href="${join(APP, 'assets', 'splash-icon-dark.png')}" x="44" y="112" width="190" height="190"/>
<text x="248" y="222" ${FONT} font-size="66" letter-spacing="-1" fill="${CREAM}">Lista do</text>
<text x="248" y="292" ${FONT} font-size="66" letter-spacing="-1" fill="${EMBER}">Churras</text>
<text x="64" y="376" ${BODY} font-size="30" fill="${SOFT}">Quanto comprar para o churrasco</text>
<g transform="rotate(-8 830 300)">${phone(join(RAW, `${SLIDES[0].raw}.png`), 650, 70, screenW)}</g>
</svg>`;
}

function render(name: string, svg: string, width: number, out: string): void {
  mkdirSync(WORK, { recursive: true });
  const src = join(WORK, `${name}.svg`);
  writeFileSync(src, svg);
  execFileSync('resvg', ['-w', String(width), src, out]);
  // Play rejects alpha in the feature graphic and screenshots; flattening also drops date chunks so reruns are byte-stable.
  execFileSync('magick', [out, '-background', CHARCOAL, '-alpha', 'remove', '-alpha', 'off', '-define', 'png:exclude-chunks=date,time', out]);
  console.log(`build-store: ${out}`);
}

const missing = SLIDES.map((s) => join(RAW, `${s.raw}.png`)).filter((p) => !existsSync(p));
if (missing.length) throw new Error(`capture these first:\n${missing.join('\n')}`);

const shots = join(IMAGES, 'phoneScreenshots');
rmSync(shots, { recursive: true, force: true });
mkdirSync(shots, { recursive: true });
SLIDES.forEach((s, i) => render(`${i + 1}_${s.slug}`, slideSvg(s), 1440, join(shots, `${i + 1}_${s.slug}.png`)));
render('featureGraphic', featureSvg(), 1024, join(IMAGES, 'featureGraphic.png'));
// Play masks the square itself, so crop the adaptive foreground wider than the launcher's 72 dp to give the flame room.
const ICON_CROP_DP = 84;
const crop = Math.round((ICON_CROP_DP / 108) * 1024);
execFileSync('magick', [
  join(APP, 'assets', 'android-icon-foreground.png'),
  '-gravity', 'center', '-crop', `${crop}x${crop}+0+0`, '+repage',
  '-background', CHARCOAL, '-alpha', 'remove', '-alpha', 'off',
  '-resize', '512x512', '-define', 'png:exclude-chunks=date,time', join(IMAGES, 'icon.png'),
]);
console.log(`build-store: ${join(IMAGES, 'icon.png')}`);
