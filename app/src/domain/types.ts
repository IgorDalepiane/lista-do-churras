import type { CutId, ItemId, ListaSecao, SideId, Unit } from './catalog';

export type Hunger = 'pouco' | 'medio' | 'muito';

export type ChurrascoInput = {
  homens: number;
  mulheres: number;
  criancas: number;
  fomeHomem: Hunger;
  fomeMulher: Hunger;
  fomeCrianca: Hunger;
  horas: number;
  corteIds: CutId[];
  percentuais: Partial<Record<CutId, number>>;
  acompanhamentoIds: SideId[];
  bebidaAlcoolica: boolean;
  quantosBebem: number;
  incluirRefrigerante: boolean;
  incluirSuco: boolean;
  incluirAgua: boolean;
};

/** A list line. nome, unidade and secao always come from ITEMS[id]; build one with `linha`. */
export type ListaItem = {
  readonly id: ItemId;
  readonly nome: string;
  readonly quantidade: number;
  readonly unidade: Unit;
  readonly secao: ListaSecao;
};

export type ListaOk = { readonly ok: true; readonly carneKg: number; readonly itens: readonly ListaItem[] };
export type Lista = ListaOk | { readonly ok: false; readonly motivo: string };
