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

export type ArticleSlug = PessoasSlug;

export const SLUGS: readonly ArticleSlug[] = [...PESSOAS_SLUGS];
