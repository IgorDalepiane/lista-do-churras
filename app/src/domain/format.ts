import { SECOES, type ListaSecao, type Unit } from './catalog';
import type { Lista } from './types';

export function groupItens<T extends { readonly secao: ListaSecao }>(
  itens: readonly T[],
): { secao: ListaSecao; itens: T[] }[] {
  return SECOES.map((secao) => ({ secao, itens: itens.filter((i) => i.secao === secao) })).filter(
    (g) => g.itens.length > 0,
  );
}

export function formatQty(n: number, unidade: Unit): string {
  const formatted = new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: unidade === 'un' ? 0 : 1,
    maximumFractionDigits: unidade === 'un' ? 0 : 2,
  }).format(n);
  return `${formatted} ${unidade}`;
}

export function listaTexto(lista: Lista): string {
  if (!lista.ok) return lista.motivo;
  const lines = ['Lista do Churras', ''];
  for (const item of lista.itens) {
    lines.push(`${item.nome}: ${formatQty(item.quantidade, item.unidade)}`);
  }
  lines.push('');
  lines.push(`Carne total: ${formatQty(lista.carneKg, 'kg')}`);
  return lines.join('\n');
}
