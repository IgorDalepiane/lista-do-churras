// Shared by the articles: every quantity an article prints comes from calcularLista through here,
// so a rule change in the calculator changes the articles on the next build.
// A broken example (invalid input, missing line) throws at module load and fails the build.

import { calcularLista } from '../domain/calculate';
import { ITEMS, type ItemId } from '../domain/catalog';
import { formatQty } from '../domain/format';
import type { ChurrascoInput, Hunger, ListaOk } from '../domain/types';

/** What the articles call "fome média, 4 horas": one cut, nothing else picked. */
export const PADRAO: ChurrascoInput = {
  homens: 0,
  mulheres: 0,
  criancas: 0,
  fomeHomem: 'medio',
  fomeMulher: 'medio',
  fomeCrianca: 'medio',
  horas: 4,
  corteIds: ['picanha'],
  percentuais: {},
  acompanhamentoIds: [],
  bebidaAlcoolica: false,
  quantosBebem: 0,
  incluirRefrigerante: false,
  incluirSuco: false,
  incluirAgua: false,
};

export function conta(mudancas: Partial<ChurrascoInput>): ListaOk {
  const lista = calcularLista({ ...PADRAO, ...mudancas });
  if (!lista.ok) throw new Error(`Exemplo de artigo inválido: ${lista.motivo}`);
  return lista;
}

export function qtd(lista: ListaOk, id: ItemId): number {
  const item = lista.itens.find((i) => i.id === id);
  if (!item) throw new Error(`Exemplo de artigo sem a linha ${id}`);
  return item.quantidade;
}

/** The line as the list screen shows it, e.g. "2,5 kg". */
export function mostra(lista: ListaOk, id: ItemId): string {
  return formatQty(qtd(lista, id), ITEMS[id].unidade);
}

export const kg = (n: number): string => formatQty(n, 'kg');
export const litros = (n: number): string => formatQty(n, 'L');
export const num = (n: number): string => new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 }).format(n);

/** Same hunger for the three groups. */
export function fome(h: Hunger): Pick<ChurrascoInput, 'fomeHomem' | 'fomeMulher' | 'fomeCrianca'> {
  return { fomeHomem: h, fomeMulher: h, fomeCrianca: h };
}

/** Half men, half women. With an odd headcount the extra person is a man. */
export function meioAMeio(pessoas: number): Pick<ChurrascoInput, 'homens' | 'mulheres'> {
  return { homens: Math.ceil(pessoas / 2), mulheres: Math.floor(pessoas / 2) };
}

export type Grupo = 'homens' | 'mulheres' | 'criancas';

/** Grams of meat per person of one group, from a list of 100 people (avoids per-line rounding). */
export function gPorPessoa(grupo: Grupo, mudancas: Partial<ChurrascoInput> = {}): number {
  const n = 100;
  const lista = conta({
    ...mudancas,
    homens: grupo === 'homens' ? n : 0,
    mulheres: grupo === 'mulheres' ? n : 0,
    criancas: grupo === 'criancas' ? n : 0,
  });
  return Math.round((lista.carneKg * 1000) / n);
}

/** Quantity of one item per person, from a list of 100 men. */
export function porPessoa(id: ItemId, mudancas: Partial<ChurrascoInput> = {}): number {
  const n = 100;
  return qtd(conta({ homens: n, ...mudancas }), id) / n;
}
