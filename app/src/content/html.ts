import { colorsFor } from '../ui/palette';
import { inlineText, TIPO_LABEL, type Article, type Block, type Inline } from './model';
import type { ArticleSlug } from './slugs';

export const SITE = {
  origin: 'https://lista-do-churras.expo.app',
  nome: 'Lista do Churras',
  playUrl: 'https://play.google.com/store/apps/details?id=com.listadochurras.app',
  ogImage: '/og.png',
} as const;

export const paths = {
  indice: '/artigos/',
  artigo: (slug: ArticleSlug) => `/artigos/${slug}/`,
  file: (urlPath: string) => (urlPath.endsWith('/') ? `${urlPath.slice(1)}index.html` : urlPath.slice(1)),
} as const;

export const INDICE = {
  titulo: 'Guias e receitas de churrasco',
  descricao:
    'Quanto comprar de carne, carvão e bebida, como acender a churrasqueira e receitas de acompanhamento. Guias com a conta do app Lista do Churras.',
} as const;

/** Files the web root must keep: the privacy policy Play points at, and the AdMob seller list. */
export const PROTECTED_FILES = ['index.html', 'app-ads.txt'] as const;

export type SiteFile = { readonly file: string; readonly body: string };

export function siteFiles(articles: readonly Article[]): SiteFile[] {
  const problems = contentProblems(articles);
  if (problems.length) throw new Error(`content rules:\n${problems.join('\n')}`);
  const pages = [
    { url: paths.indice, body: indexHtml(articles) },
    ...articles.map((a) => ({ url: paths.artigo(a.slug), body: articleHtml(a, articles) })),
  ];
  const files: SiteFile[] = [
    ...pages.flatMap((p) => [
      { file: paths.file(p.url), body: p.body },
      // EAS Hosting answers /x from x.html; without it the no-slash URL serves another page.
      { file: `${p.url.slice(1, -1)}.html`, body: p.body },
    ]),
    { file: 'sitemap.xml', body: sitemapXml(articles) },
    { file: 'robots.txt', body: robotsTxt() },
  ];
  const clash = files.find((f) => (PROTECTED_FILES as readonly string[]).includes(f.file));
  if (clash) throw new Error(`the SEO build must not write ${clash.file}`);
  return files;
}

export function contentProblems(articles: readonly Article[]): string[] {
  const problems: string[] = [];
  const seen = new Map<string, string>();
  for (const a of articles) {
    if (a.titulo.length > 60) problems.push(`${a.slug}: title has ${a.titulo.length} characters, max 60`);
    if (a.descricao.length < 70 || a.descricao.length > 160)
      problems.push(`${a.slug}: description has ${a.descricao.length} characters, needs 70 to 160`);
    const twin = seen.get(a.titulo);
    if (twin) problems.push(`${a.slug}: same title as ${twin}`);
    seen.set(a.titulo, a.slug);
  }
  return problems;
}

const url = (path: string) => `${SITE.origin}${path}`;

export function articleHtml(a: Article, all: readonly Article[]): string {
  const canonical = url(paths.artigo(a.slug));
  const related = all.filter((x) => x.slug !== a.slug).sort((x, y) => Number(y.tipo === a.tipo) - Number(x.tipo === a.tipo)).slice(0, 4);
  const ld = [articleLd(a, canonical), breadcrumbLd(a, canonical), ...faqLd(a.corpo)];
  const body = `<nav class="crumbs"><a href="${paths.indice}">${esc(INDICE.titulo)}</a> › ${esc(TIPO_LABEL[a.tipo])}</nav>
<article>
<h1>${esc(a.titulo)}</h1>
<p class="meta">Atualizado em ${dataLonga(a.atualizado)}</p>
${a.tipo === 'receita' ? recipeHtml(a.receita) : ''}${a.corpo.map(blockHtml).join('\n')}
</article>
<aside><h2>Leia também</h2><ul>${related.map((r) => `<li><a href="${paths.artigo(r.slug)}">${esc(r.titulo)}</a></li>`).join('')}</ul></aside>`;
  return page({ titulo: a.titulo, descricao: a.descricao, canonical, ogType: 'article', ld, body });
}

export function indexHtml(all: readonly Article[]): string {
  const canonical = url(paths.indice);
  const sections = (['guia', 'receita'] as const)
    .map((tipo) => {
      const items = all.filter((a) => a.tipo === tipo);
      if (!items.length) return '';
      const cards = items
        .map((a) => `<li><a href="${paths.artigo(a.slug)}"><strong>${esc(a.titulo)}</strong><span>${esc(a.descricao)}</span></a></li>`)
        .join('\n');
      return `<h2>${esc(TIPO_LABEL[tipo])}</h2>\n<ul class="cards">\n${cards}\n</ul>`;
    })
    .join('\n');
  const body = `<h1>${esc(INDICE.titulo)}</h1>\n<p>${esc(INDICE.descricao)}</p>\n${sections}`;
  return page({ titulo: INDICE.titulo, descricao: INDICE.descricao, canonical, ogType: 'website', ld: [], body });
}

export function sitemapXml(all: readonly Article[]): string {
  const newest = all.map((a) => a.atualizado).sort().at(-1);
  const entries = [
    { loc: url('/') },
    { loc: url(paths.indice), lastmod: newest },
    ...all.map((a) => ({ loc: url(paths.artigo(a.slug)), lastmod: a.atualizado })),
  ];
  const urls = entries
    .map((e) => `  <url><loc>${esc(e.loc)}</loc>${e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : ''}</url>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function robotsTxt(): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${url('/sitemap.xml')}\n`;
}

function page(p: {
  titulo: string;
  descricao: string;
  canonical: string;
  ogType: 'article' | 'website';
  ld: readonly object[];
  body: string;
}): string {
  const ld = p.ld.map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`).join('\n');
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.titulo)}</title>
<meta name="description" content="${esc(p.descricao)}">
<link rel="canonical" href="${esc(p.canonical)}">
<meta property="og:type" content="${p.ogType}">
<meta property="og:site_name" content="${SITE.nome}">
<meta property="og:locale" content="pt_BR">
<meta property="og:title" content="${esc(p.titulo)}">
<meta property="og:description" content="${esc(p.descricao)}">
<meta property="og:url" content="${esc(p.canonical)}">
<meta property="og:image" content="${url(SITE.ogImage)}">
<meta name="twitter:card" content="summary">
${ld}
<style>${CSS}</style>
</head>
<body>
<header><a class="brand" href="${paths.indice}">${SITE.nome}</a></header>
<main>
${p.body}
</main>
<footer>
<p><a class="play" href="${SITE.playUrl}">Baixe o Lista do Churras na Google Play</a></p>
<p><a href="/">Política de privacidade</a></p>
</footer>
</body>
</html>
`;
}

function blockHtml(b: Block): string {
  switch (b.t) {
    case 'p':
      return `<p>${inlineHtml(b.text)}</p>`;
    case 'h2':
      return `<h2>${esc(b.text)}</h2>`;
    case 'ul':
    case 'ol':
      return `<${b.t}>${b.items.map((i) => `<li>${inlineHtml(i)}</li>`).join('')}</${b.t}>`;
    case 'dica':
      return `<p class="dica"><strong>Dica:</strong> ${inlineHtml(b.text)}</p>`;
    case 'tabela':
      return `<table><thead><tr>${b.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${b.rows
        .map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`)
        .join('')}</tbody></table>`;
    case 'faq':
      return `<section class="faq"><h2>Perguntas frequentes</h2>${b.items
        .map((i) => `<h3>${esc(i.q)}</h3><p>${inlineHtml(i.a)}</p>`)
        .join('')}</section>`;
    case 'cta':
      return `<p class="cta"><a href="${SITE.playUrl}">Calcular meu churrasco no app</a></p>`;
    default: {
      const exhaustive: never = b;
      return exhaustive;
    }
  }
}

function inlineHtml(text: readonly Inline[]): string {
  return text
    .map((x) => {
      if (typeof x === 'string') return esc(x);
      if ('b' in x) return `<strong>${esc(x.b)}</strong>`;
      return `<a href="${paths.artigo(x.link)}">${esc(x.text)}</a>`;
    })
    .join('');
}

function recipeHtml(r: Extract<Article, { tipo: 'receita' }>['receita']): string {
  return `<section class="receita">
<p class="meta">Rende ${esc(r.rendimento)} · Preparo ${r.preparoMin} min · Cozimento ${r.cozimentoMin} min</p>
<h2>Ingredientes</h2><ul>${r.ingredientes.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
<h2>Modo de preparo</h2><ol>${r.passos.map((p) => `<li>${esc(p)}</li>`).join('')}</ol>
</section>
`;
}

const ORG = { '@type': 'Organization', name: SITE.nome, url: SITE.origin } as const;

function articleLd(a: Article, canonical: string): object {
  const common = {
    '@context': 'https://schema.org',
    description: a.descricao,
    image: url(SITE.ogImage),
    datePublished: a.publicado,
    dateModified: a.atualizado,
    inLanguage: 'pt-BR',
    author: ORG,
    publisher: ORG,
    mainEntityOfPage: canonical,
  };
  if (a.tipo === 'guia') return { ...common, '@type': 'Article', headline: a.titulo };
  const r = a.receita;
  return {
    ...common,
    '@type': 'Recipe',
    name: a.titulo,
    recipeYield: r.rendimento,
    prepTime: `PT${r.preparoMin}M`,
    cookTime: `PT${r.cozimentoMin}M`,
    totalTime: `PT${r.preparoMin + r.cozimentoMin}M`,
    recipeCuisine: 'Brasileira',
    keywords: a.buscaAlvo,
    recipeIngredient: r.ingredientes,
    recipeInstructions: r.passos.map((text) => ({ '@type': 'HowToStep', text })),
  };
}

function breadcrumbLd(a: Article, canonical: string): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: INDICE.titulo, item: url(paths.indice) },
      { '@type': 'ListItem', position: 2, name: a.titulo, item: canonical },
    ],
  };
}

function faqLd(corpo: readonly Block[]): object[] {
  const items = corpo.flatMap((b) => (b.t === 'faq' ? b.items : []));
  if (!items.length) return [];
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: items.map((i) => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: inlineText(i.a) } })),
    },
  ];
}

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

function dataLonga(d: string): string {
  const [y, m, day] = d.split('-').map(Number);
  return `${day} de ${MESES[m - 1]} de ${y}`;
}

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const C = colorsFor('padrao');

const CSS = `*{box-sizing:border-box}body{margin:0;background:${C.bg};color:${C.ink};font:17px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
header,main,footer{max-width:720px;margin:0 auto;padding:0 20px}header{padding-top:20px}
.brand{color:${C.accent};font-weight:800;text-decoration:none;font-size:18px}
h1{font-size:32px;line-height:1.2;letter-spacing:-.5px;margin:16px 0 4px}h2{margin-top:32px;font-size:22px}h3{font-size:17px;margin:20px 0 4px}
a{color:${C.accent}}.meta,.crumbs{color:${C.muted};font-size:14px}.crumbs a{color:${C.muted}}
table{width:100%;border-collapse:collapse;background:${C.card};border-radius:12px;overflow:hidden;margin:12px 0}
th,td{text-align:left;padding:10px 12px;border-bottom:1px solid ${C.line}}th{background:${C.accentSoft}}
.dica{background:${C.accentSoft};border-radius:12px;padding:12px 16px}
.receita{background:${C.card};border-radius:16px;padding:4px 20px 12px;margin:16px 0}
.cta a,.play{display:inline-block;background:${C.ink};color:${C.card};text-decoration:none;font-weight:800;border-radius:999px;padding:14px 22px}
.cards{list-style:none;padding:0}.cards a{display:block;background:${C.card};border-radius:16px;padding:16px;margin:10px 0;text-decoration:none;color:${C.ink}}
.cards span{display:block;color:${C.muted};font-size:15px}aside ul{padding-left:20px}
footer{padding-top:24px;padding-bottom:40px;border-top:1px solid ${C.line};margin-top:40px}`;
