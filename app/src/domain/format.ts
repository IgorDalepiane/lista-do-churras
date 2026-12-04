import { SECAO_LABEL, SECOES, type ListaSecao, type Unit } from './catalog';
import type { ListaItem } from './types';

export function groupItens<T extends { readonly secao: ListaSecao }>(
  itens: readonly T[],
): { secao: ListaSecao; itens: T[] }[] {
  return SECOES.map((secao) => ({ secao, itens: itens.filter((i) => i.secao === secao) })).filter(
    (g) => g.itens.length > 0,
  );
}

export function formatNum(n: number, unidade: Unit): string {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: unidade === 'un' ? 0 : 1,
    maximumFractionDigits: unidade === 'un' ? 0 : 2,
  }).format(n);
}

export function formatQty(n: number, unidade: Unit): string {
  return `${formatNum(n, unidade)} ${unidade}`;
}

export const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.listadochurras.app';

const SECAO_EMOJI: Record<ListaSecao, string> = { carne: '🥩', acompanhamento: '🥗', basico: '🔥', bebida: '🥤' };

/** What Compartilhar and Copiar send. `comprado` exists only on a saved checklist. */
export type ShareDoc = {
  readonly titulo: string;
  readonly meta: string;
  readonly itens: readonly (ListaItem & { readonly comprado?: boolean })[];
};

export function listaTexto(doc: ShareDoc): string {
  const lines = [`🔥 ${doc.titulo}`, doc.meta];
  for (const g of groupItens(doc.itens)) {
    const total = g.secao === 'carne' ? ` · ${formatQty(sumKg(g.itens), 'kg')}` : '';
    lines.push('', `${SECAO_EMOJI[g.secao]} ${SECAO_LABEL[g.secao]}${total}`);
    for (const i of g.itens) lines.push(`${i.comprado ? '✅' : '•'} ${i.nome}: ${formatQty(i.quantidade, i.unidade)}`);
  }
  lines.push('', 'Feito com Lista do Churras', PLAY_URL);
  return lines.join('\n');
}

function sumKg(itens: readonly ListaItem[]): number {
  return itens.reduce((g, i) => g + Math.round(i.quantidade * 1000), 0) / 1000;
}

/**
 * What the user typed on the Edit screen. Accepts "1,5" and "1.5"; `un` takes whole numbers only.
 * Zero is valid ("não preciso disso"). Empty, negative, or above 999 is null.
 */
export function parseQuantidade(text: string, unidade: Unit): number | null {
  const t = text.trim().replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(t)) return null;
  const n = Number(t);
  if (n > 999 || (unidade === 'un' && !Number.isInteger(n))) return null;
  return Math.round(n * 100) / 100;
}
