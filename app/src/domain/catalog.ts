// The one registry of everything that can go on a list. CutId, SideId and ItemId are derived from
// these keys, so adding an item is one entry here; tsc then asks for its icon in ui/icons.tsx.
import type { Hunger } from './types';

export type Unit = 'kg' | 'L' | 'un';

export const SECOES = ['carne', 'acompanhamento', 'carvao', 'bebida'] as const;
export type ListaSecao = (typeof SECOES)[number];

export const SECAO_LABEL: Record<ListaSecao, string> = {
  carne: 'Carne',
  acompanhamento: 'Mesa',
  carvao: 'Fogo',
  bebida: 'Bebida',
};

export const CUTS = {
  picanha: { nome: 'Picanha' },
  alcatra: { nome: 'Alcatra' },
  maminha: { nome: 'Maminha' },
  fraldinha: { nome: 'Fraldinha' },
  contrafile: { nome: 'Contrafilé' },
  costela: { nome: 'Costela' },
  cupim: { nome: 'Cupim' },
  linguica: { nome: 'Linguiça' },
  frango: { nome: 'Frango' },
  coracao: { nome: 'Coração' },
} as const satisfies Record<string, { nome: string }>;
export type CutId = keyof typeof CUTS;

export const SIDES = {
  farofa: { nome: 'Farofa', unidade: 'kg' },
  vinagrete: { nome: 'Vinagrete', unidade: 'kg' },
  pao: { nome: 'Pão', unidade: 'un' },
  pao_de_alho: { nome: 'Pão de alho', unidade: 'un' },
  queijo_coalho: { nome: 'Queijo coalho', unidade: 'un' },
  gelo: { nome: 'Gelo', unidade: 'kg' },
  copo: { nome: 'Copo', unidade: 'un' },
  prato: { nome: 'Prato', unidade: 'un' },
} as const satisfies Record<string, { nome: string; unidade: Unit }>;
export type SideId = keyof typeof SIDES;

/** Added to every list without a question. */
export const ESSENTIALS = {
  carvao: { nome: 'Carvão', unidade: 'kg' },
} as const satisfies Record<string, { nome: string; unidade: Unit }>;
export type EssentialId = keyof typeof ESSENTIALS;

export const DRINKS = {
  cerveja: { nome: 'Cerveja', unidade: 'L' },
  refrigerante: { nome: 'Refrigerante', unidade: 'L' },
  agua: { nome: 'Água', unidade: 'L' },
} as const satisfies Record<string, { nome: string; unidade: Unit }>;
export type DrinkId = keyof typeof DRINKS;

export type ItemId = CutId | SideId | EssentialId | DrinkId;

export type ItemSpec = { readonly nome: string; readonly unidade: Unit; readonly secao: ListaSecao };

export const ITEMS: Readonly<Record<ItemId, ItemSpec>> = buildItems();

export const CUT_IDS = Object.keys(CUTS) as readonly CutId[];
export const SIDE_IDS = Object.keys(SIDES) as readonly SideId[];
export const ITEM_IDS = Object.keys(ITEMS) as readonly ItemId[];

export function isItemId(v: unknown): v is ItemId {
  return typeof v === 'string' && Object.hasOwn(ITEMS, v);
}

function buildItems(): Record<ItemId, ItemSpec> {
  const groups: [Record<string, { nome: string; unidade?: Unit }>, ListaSecao][] = [
    [CUTS, 'carne'],
    [SIDES, 'acompanhamento'],
    [ESSENTIALS, 'carvao'],
    [DRINKS, 'bebida'],
  ];
  const items: Record<string, ItemSpec> = {};
  for (const [registry, secao] of groups) {
    for (const [id, spec] of Object.entries(registry)) {
      if (id in items) throw new Error(`catalog: item id "${id}" is defined twice`);
      items[id] = { nome: spec.nome, unidade: spec.unidade ?? 'kg', secao };
    }
  }
  return items as Record<ItemId, ItemSpec>;
}

export const HUNGER_LABEL: Record<Hunger, string> = {
  pouco: 'Pouco',
  medio: 'Médio',
  muito: 'Muito',
};

export const BASE_G = { homem: 500, mulher: 350, crianca: 200 } as const;
export const HUNGER_MUL: Record<Hunger, number> = {
  pouco: 0.75,
  medio: 1,
  muito: 1.5,
};
