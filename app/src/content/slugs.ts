// Slugs are URLs (/artigos/<slug>/). Add, never rename: renaming breaks inbound links.

/** Generated headcount guides (pessoas.ts), keyed by slug. */
export const PESSOAS = {
  'churrasco-para-10-pessoas': 10,
  'churrasco-para-15-pessoas': 15,
  'churrasco-para-20-pessoas': 20,
  'churrasco-para-30-pessoas': 30,
  'churrasco-para-40-pessoas': 40,
  'churrasco-para-50-pessoas': 50,
  'churrasco-para-100-pessoas': 100,
} as const;
export type PessoasSlug = keyof typeof PESSOAS;
export const PESSOAS_SLUGS = Object.keys(PESSOAS) as readonly PessoasSlug[];

/** Hand-written guides and recipes, one module each under articles/. */
export const WRITTEN = [
  'quanto-de-carne-por-pessoa',
  'quantos-kg-de-carne-para-churrasco',
  'quanto-de-carvao-para-churrasco',
  'quanta-cerveja-e-refrigerante-por-pessoa',
  'quanto-de-gelo-para-churrasco',
  'quanto-de-linguica-por-pessoa',
  'melhores-cortes-para-churrasco',
  'lista-de-compras-churrasco',
  'churrasco-barato',
  'como-acender-carvao',
  'como-salgar-carne-com-sal-grosso',
  'pao-de-alho-caseiro',
  'vinagrete-de-churrasco',
  'farofa-de-churrasco',
  'costelinha-suina-na-churrasqueira',
] as const;

export type ArticleSlug = (typeof WRITTEN)[number] | PessoasSlug;

export const SLUGS: readonly ArticleSlug[] = [...WRITTEN, ...PESSOAS_SLUGS];
