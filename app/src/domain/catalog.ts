// The one registry of everything that can go on a list. CutId, SideId and ItemId are derived from
// these keys, so adding an item is one entry here; tsc then asks for its icon in ui/icons.tsx.
import type { Hunger } from './types';

export type Unit = 'kg' | 'L' | 'un';

export const SECOES = ['carne', 'acompanhamento', 'basico', 'bebida'] as const;
export type ListaSecao = (typeof SECOES)[number];

export const SECAO_LABEL: Record<ListaSecao, string> = {
  carne: 'Carne',
  acompanhamento: 'Mesa',
  basico: 'Fogo e sal',
  bebida: 'Bebida',
};

export const CUT_GROUPS = ['boi', 'porco', 'frango_e_outros'] as const;
export type CutGroup = (typeof CUT_GROUPS)[number];

export const CUT_GROUP_LABEL: Record<CutGroup, string> = {
  boi: 'Boi',
  porco: 'Porco',
  frango_e_outros: 'Frango e outros',
};

export const CUTS = {
  picanha: { nome: 'Picanha', grupo: 'boi' },
  alcatra: { nome: 'Alcatra', grupo: 'boi' },
  maminha: { nome: 'Maminha', grupo: 'boi' },
  fraldinha: { nome: 'Fraldinha', grupo: 'boi' },
  contrafile: { nome: 'Contrafilé', grupo: 'boi' },
  costela: { nome: 'Costela', grupo: 'boi' },
  cupim: { nome: 'Cupim', grupo: 'boi' },
  picanha_suina: { nome: 'Picanha suína', grupo: 'porco' },
  costelinha_suina: { nome: 'Costelinha de porco', grupo: 'porco' },
  panceta: { nome: 'Panceta', grupo: 'porco' },
  linguica: { nome: 'Linguiça', grupo: 'porco' },
  frango: { nome: 'Frango', grupo: 'frango_e_outros' },
  coracao: { nome: 'Coração', grupo: 'frango_e_outros' },
} as const satisfies Record<string, { nome: string; grupo: CutGroup }>;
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
  sal_grosso: { nome: 'Sal grosso', unidade: 'kg' },
} as const satisfies Record<string, { nome: string; unidade: Unit }>;
export type EssentialId = keyof typeof ESSENTIALS;

export const DRINKS = {
  cerveja: { nome: 'Cerveja', unidade: 'L' },
  refrigerante: { nome: 'Refrigerante', unidade: 'L' },
  suco: { nome: 'Suco', unidade: 'L' },
  agua: { nome: 'Água', unidade: 'L' },
} as const satisfies Record<string, { nome: string; unidade: Unit }>;
export type DrinkId = keyof typeof DRINKS;

export type ItemId = CutId | SideId | EssentialId | DrinkId;

export type ItemSpec = { readonly nome: string; readonly unidade: Unit; readonly secao: ListaSecao };

export const ITEMS: Readonly<Record<ItemId, ItemSpec>> = buildItems();

export const CUT_IDS = Object.keys(CUTS) as readonly CutId[];
export const CUTS_BY_GROUP: readonly { grupo: CutGroup; ids: CutId[] }[] = CUT_GROUPS.map((grupo) => ({
  grupo,
  ids: CUT_IDS.filter((id) => CUTS[id].grupo === grupo),
}));
export const SIDE_IDS = Object.keys(SIDES) as readonly SideId[];
export const ITEM_IDS = Object.keys(ITEMS) as readonly ItemId[];

export function isItemId(v: unknown): v is ItemId {
  return typeof v === 'string' && Object.hasOwn(ITEMS, v);
}

function buildItems(): Record<ItemId, ItemSpec> {
  const groups: [Record<string, { nome: string; unidade?: Unit }>, ListaSecao][] = [
    [CUTS, 'carne'],
    [SIDES, 'acompanhamento'],
    [ESSENTIALS, 'basico'],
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

/** Coarse salt per kg of meat, sold in 500 g packs. */
export const SAL_GROSSO = { gPorKgCarne: 40, minimoKg: 0.5, pacoteKg: 0.5 } as const;
/** Soft drink per non-drinker over a 4 h churrasco, split across the soft drinks picked. */
export const SEM_ALCOOL_L_POR_PESSOA = 0.6;
