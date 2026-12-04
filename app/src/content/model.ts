import type { ArticleSlug } from './slugs';

export type Inline = string | { readonly b: string } | { readonly link: ArticleSlug; readonly text: string };

export type Block =
  | { readonly t: 'p'; readonly text: readonly Inline[] }
  | { readonly t: 'h2'; readonly text: string }
  | { readonly t: 'ul'; readonly items: readonly (readonly Inline[])[] }
  | { readonly t: 'ol'; readonly items: readonly (readonly Inline[])[] }
  | { readonly t: 'dica'; readonly text: readonly Inline[] }
  | { readonly t: 'tabela'; readonly head: readonly string[]; readonly rows: readonly (readonly string[])[] }
  | { readonly t: 'faq'; readonly items: readonly { readonly q: string; readonly a: readonly Inline[] }[] }
  | { readonly t: 'cta' };

export type ISODate = `${number}-${number}-${number}`;

type ArticleBase = {
  readonly slug: ArticleSlug;
  readonly titulo: string;
  readonly descricao: string;
  readonly buscaAlvo: string;
  readonly publicado: ISODate;
  readonly atualizado: ISODate;
  readonly corpo: readonly Block[];
};

export type Guia = ArticleBase & { readonly tipo: 'guia' };

export type Receita = ArticleBase & {
  readonly tipo: 'receita';
  readonly receita: {
    readonly rendimento: string;
    readonly preparoMin: number;
    readonly cozimentoMin: number;
    readonly ingredientes: readonly string[];
    readonly passos: readonly string[];
  };
};

export type Article = Guia | Receita;

export const TIPO_LABEL: Record<Article['tipo'], string> = { guia: 'Guias', receita: 'Receitas' };

export function inlineText(text: readonly Inline[]): string {
  return text.map((x) => (typeof x === 'string' ? x : 'b' in x ? x.b : x.text)).join('');
}
