import { inlineText, type Article, type Block } from './model';
import { paginaPessoas } from './pessoas';
import quantoDeCarnePorPessoa from './articles/quanto-de-carne-por-pessoa';
import quantosKgDeCarneParaChurrasco from './articles/quantos-kg-de-carne-para-churrasco';
import quantoDeCarvaoParaChurrasco from './articles/quanto-de-carvao-para-churrasco';
import quantaCervejaERefrigerantePorPessoa from './articles/quanta-cerveja-e-refrigerante-por-pessoa';
import quantoDeGeloParaChurrasco from './articles/quanto-de-gelo-para-churrasco';
import quantoDeLinguicaPorPessoa from './articles/quanto-de-linguica-por-pessoa';
import melhoresCortesParaChurrasco from './articles/melhores-cortes-para-churrasco';
import listaDeComprasChurrasco from './articles/lista-de-compras-churrasco';
import churrascoBarato from './articles/churrasco-barato';
import comoAcenderCarvao from './articles/como-acender-carvao';
import comoSalgarCarneComSalGrosso from './articles/como-salgar-carne-com-sal-grosso';
import paoDeAlhoCaseiro from './articles/pao-de-alho-caseiro';
import vinagreteDeChurrasco from './articles/vinagrete-de-churrasco';
import farofaDeChurrasco from './articles/farofa-de-churrasco';
import costelinhaSuinaNaChurrasqueira from './articles/costelinha-suina-na-churrasqueira';
import type { ArticleSlug } from './slugs';

export type { Article, Block, Guia, Inline, Receita } from './model';
export { inlineText, TIPO_LABEL } from './model';
export type { ArticleSlug } from './slugs';
export { SLUGS } from './slugs';

/** tsc requires every slug, and each value's slug must equal its key. */
export const ARTICLES: { readonly [S in ArticleSlug]: Article & { readonly slug: S } } = {
  'quanto-de-carne-por-pessoa': quantoDeCarnePorPessoa,
  'quantos-kg-de-carne-para-churrasco': quantosKgDeCarneParaChurrasco,
  'quanto-de-carvao-para-churrasco': quantoDeCarvaoParaChurrasco,
  'quanta-cerveja-e-refrigerante-por-pessoa': quantaCervejaERefrigerantePorPessoa,
  'quanto-de-gelo-para-churrasco': quantoDeGeloParaChurrasco,
  'quanto-de-linguica-por-pessoa': quantoDeLinguicaPorPessoa,
  'melhores-cortes-para-churrasco': melhoresCortesParaChurrasco,
  'lista-de-compras-churrasco': listaDeComprasChurrasco,
  'churrasco-barato': churrascoBarato,
  'como-acender-carvao': comoAcenderCarvao,
  'como-salgar-carne-com-sal-grosso': comoSalgarCarneComSalGrosso,
  'pao-de-alho-caseiro': paoDeAlhoCaseiro,
  'vinagrete-de-churrasco': vinagreteDeChurrasco,
  'farofa-de-churrasco': farofaDeChurrasco,
  'costelinha-suina-na-churrasqueira': costelinhaSuinaNaChurrasqueira,
  'churrasco-para-10-pessoas': paginaPessoas('churrasco-para-10-pessoas'),
  'churrasco-para-15-pessoas': paginaPessoas('churrasco-para-15-pessoas'),
  'churrasco-para-20-pessoas': paginaPessoas('churrasco-para-20-pessoas'),
  'churrasco-para-30-pessoas': paginaPessoas('churrasco-para-30-pessoas'),
  'churrasco-para-40-pessoas': paginaPessoas('churrasco-para-40-pessoas'),
  'churrasco-para-50-pessoas': paginaPessoas('churrasco-para-50-pessoas'),
  'churrasco-para-100-pessoas': paginaPessoas('churrasco-para-100-pessoas'),
};

export function getArticle(slug: ArticleSlug): Article {
  return ARTICLES[slug];
}

/** Guias, then receitas; newest `atualizado` first, then by title. */
export function articlesByTipo(): { tipo: Article['tipo']; artigos: Article[] }[] {
  const all: Article[] = Object.values(ARTICLES);
  return (['guia', 'receita'] as const)
    .map((tipo) => ({
      tipo,
      artigos: all
        .filter((a) => a.tipo === tipo)
        .sort((a, b) => b.atualizado.localeCompare(a.atualizado) || a.titulo.localeCompare(b.titulo, 'pt-BR', { numeric: true })),
    }))
    .filter((g) => g.artigos.length > 0);
}

export function minutosDeLeitura(a: Article): number {
  const texts = a.corpo.flatMap(blockTexts);
  if (a.tipo === 'receita') texts.push(...a.receita.ingredientes, ...a.receita.passos);
  const words = texts.join(' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

function blockTexts(b: Block): string[] {
  switch (b.t) {
    case 'p':
    case 'dica':
      return [inlineText(b.text)];
    case 'h2':
      return [b.text];
    case 'ul':
    case 'ol':
      return b.items.map(inlineText);
    case 'tabela':
      return [...b.head, ...b.rows.flat()];
    case 'faq':
      return b.items.flatMap((i) => [i.q, inlineText(i.a)]);
    case 'cta':
      return [];
    default: {
      const exhaustive: never = b;
      return exhaustive;
    }
  }
}
