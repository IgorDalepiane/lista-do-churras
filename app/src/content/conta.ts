import { calcularLista } from '../domain/calculate';
import { ITEMS, type ItemId } from '../domain/catalog';
import { formatQty } from '../domain/format';
import type { ChurrascoInput, Hunger, ListaOk } from '../domain/types';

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

export function mostra(lista: ListaOk, id: ItemId): string {
  return formatQty(qtd(lista, id), ITEMS[id].unidade);
}

export const kg = (PESSOAS_SEM_ARREDONDAMENTO: number): string => formatQty(PESSOAS_SEM_ARREDONDAMENTO, 'kg');
export const litros = (PESSOAS_SEM_ARREDONDAMENTO: number): string => formatQty(PESSOAS_SEM_ARREDONDAMENTO, 'L');
export const num = (PESSOAS_SEM_ARREDONDAMENTO: number): string => new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 }).format(PESSOAS_SEM_ARREDONDAMENTO);

export function fome(h: Hunger): Pick<ChurrascoInput, 'fomeHomem' | 'fomeMulher' | 'fomeCrianca'> {
  return { fomeHomem: h, fomeMulher: h, fomeCrianca: h };
}

export function meioAMeio(pessoas: number): Pick<ChurrascoInput, 'homens' | 'mulheres'> {
  return { homens: Math.ceil(pessoas / 2), mulheres: Math.floor(pessoas / 2) };
}

export type Grupo = 'homens' | 'mulheres' | 'criancas';

const PESSOAS_SEM_ARREDONDAMENTO = 100;

export function gPorPessoa(grupo: Grupo, mudancas: Partial<ChurrascoInput> = {}): number {
  const lista = conta({
    ...mudancas,
    homens: grupo === 'homens' ? PESSOAS_SEM_ARREDONDAMENTO : 0,
    mulheres: grupo === 'mulheres' ? PESSOAS_SEM_ARREDONDAMENTO : 0,
    criancas: grupo === 'criancas' ? PESSOAS_SEM_ARREDONDAMENTO : 0,
  });
  return Math.round((lista.carneKg * 1000) / PESSOAS_SEM_ARREDONDAMENTO);
}

export function porPessoa(id: ItemId, mudancas: Partial<ChurrascoInput> = {}): number {
  return qtd(conta({ homens: PESSOAS_SEM_ARREDONDAMENTO, ...mudancas }), id) / PESSOAS_SEM_ARREDONDAMENTO;
}
