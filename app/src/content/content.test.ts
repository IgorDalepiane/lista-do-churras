import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calcularLista } from '../domain/calculate';
import { formatQty } from '../domain/format';
import { ARTICLES, SLUGS, articlesByTipo, minutosDeLeitura, type Article } from './index';
import { articleHtml, contentProblems, paths, PROTECTED_FILES, SITE, siteFiles } from './html';
import { premissas } from './pessoas';

const all: Article[] = Object.values(ARTICLES);
const files = siteFiles(all);
const fileOf = (path: string) => files.find((f) => f.file === paths.file(path))?.body ?? '';
const count = (s: string, re: RegExp) => (s.match(re) ?? []).length;
const jsonLd = (html: string) =>
  [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((m) => JSON.parse(m[1]) as { '@type': string });

const receita: Article = {
  slug: SLUGS[0],
  tipo: 'receita',
  titulo: 'Vinagrete <simples> & rápido',
  descricao: 'Receita de vinagrete de churrasco com tomate, cebola e pimentão, pronta em quinze minutos e boa para 10 pessoas.',
  buscaAlvo: 'vinagrete',
  publicado: '2026-12-01',
  atualizado: '2026-12-02',
  receita: { rendimento: '10 porções', preparoMin: 15, cozimentoMin: 0, ingredientes: ['3 tomates'], passos: ['Pique tudo.'] },
  corpo: [{ t: 'faq', items: [{ q: 'Dura quanto?', a: ['Um dia na geladeira.'] }] }],
};

test('cada artigo vira uma página completa sem JavaScript', () => {
  for (const a of all) {
    const html = fileOf(paths.artigo(a.slug));
    assert.equal(count(html, /<h1>/g), 1, a.slug);
    assert.equal(count(html, /rel="canonical"/g), 1, a.slug);
    assert.ok(html.includes(`<link rel="canonical" href="${SITE.origin}${paths.artigo(a.slug)}">`), a.slug);
    assert.ok(!/<script(?![^>]*application\/ld\+json)/.test(html), `${a.slug} has a script that is not JSON-LD`);
    assert.deepEqual(jsonLd(html).map((o) => o['@type']).slice(0, 2), [a.tipo === 'guia' ? 'Article' : 'Recipe', 'BreadcrumbList'], a.slug);
  }
});

test('o build nunca escreve a política nem o app-ads.txt', () => {
  const written = files.map((f) => f.file);
  for (const f of PROTECTED_FILES) assert.ok(!written.includes(f), f);
  assert.ok(written.includes('artigos/index.html'));
});

test('cada página também responde sem a barra final', () => {
  const byFile = new Map(files.map((f) => [f.file, f.body]));
  const pages = [paths.indice, ...SLUGS.map((s) => paths.artigo(s))];
  for (const p of pages) {
    const flat = `${p.slice(1, -1)}.html`;
    assert.equal(byFile.get(flat), byFile.get(paths.file(p)), flat);
  }
});

test('o sitemap lista a raiz, o índice e cada artigo uma vez', () => {
  const sitemap = fileOf('/sitemap.xml');
  assert.equal(count(sitemap, new RegExp(`<loc>${SITE.origin}/</loc>`, 'g')), 1);
  for (const slug of SLUGS) {
    assert.equal(count(sitemap, new RegExp(`<loc>${SITE.origin}/artigos/${slug}/</loc>`, 'g')), 1, slug);
  }
  assert.ok(fileOf('/robots.txt').includes(`Sitemap: ${SITE.origin}/sitemap.xml`));
});

test('o índice liga para todos os artigos', () => {
  const index = fileOf(paths.indice);
  for (const slug of SLUGS) assert.ok(index.includes(`href="${paths.artigo(slug)}"`), slug);
});

test('receita sai como Recipe com ingredientes, FAQ sai como FAQPage, e o texto é escapado', () => {
  const html = articleHtml(receita, [receita]);
  const ld = jsonLd(html);
  const recipe = ld.find((o) => o['@type'] === 'Recipe') as { recipeIngredient: string[]; prepTime: string } | undefined;
  assert.deepEqual(recipe?.recipeIngredient, ['3 tomates']);
  assert.equal(recipe?.prepTime, 'PT15M');
  assert.ok(ld.some((o) => o['@type'] === 'FAQPage'));
  assert.ok(html.includes('<h1>Vinagrete &lt;simples&gt; &amp; rápido</h1>'));
});

test('título longo, descrição fora da faixa e título repetido barram o build', () => {
  const longo = { ...receita, titulo: 'x'.repeat(61) };
  const curta = { ...receita, descricao: 'curta' };
  assert.equal(contentProblems([longo]).length, 1);
  assert.equal(contentProblems([curta]).length, 1);
  assert.equal(contentProblems([receita, { ...receita, slug: SLUGS[1] }]).length, 1);
  assert.throws(() => siteFiles([longo]), /title has 61 characters/);
});

test('a página de N pessoas responde com a conta da calculadora', () => {
  const lista = calcularLista(premissas(20));
  assert.ok(lista.ok);
  const html = fileOf(paths.artigo('churrasco-para-20-pessoas'));
  assert.ok(html.includes(`<strong>${formatQty(lista.carneKg, 'kg')} de carne</strong>`));
  for (const item of lista.itens) {
    assert.ok(html.includes(`<td>${item.nome}</td><td>${formatQty(item.quantidade, item.unidade)}</td>`), item.id);
  }
  assert.ok(lista.itens.some((i) => i.id === 'sal_grosso') && lista.itens.some((i) => i.id === 'cerveja'));
});

test('a aba Conteúdo agrupa por tipo e mostra o tempo de leitura', () => {
  const groups = articlesByTipo();
  assert.equal(groups.reduce((n, g) => n + g.artigos.length, 0), SLUGS.length);
  assert.ok(all.every((a) => minutosDeLeitura(a) >= 1));
});
