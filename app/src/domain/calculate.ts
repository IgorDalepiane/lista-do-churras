import { BASE_G, HUNGER_MUL, ITEMS, SAL_GROSSO, SEM_ALCOOL_L_POR_PESSOA, type ItemId, type SideId } from './catalog';
import type { ChurrascoInput, Hunger, Lista, ListaItem } from './types';

export function linha(id: ItemId, quantidade: number): ListaItem {
  return { id, quantidade, ...ITEMS[id] };
}

export function durationMul(hours: number): number {
  const h = Math.min(12, Math.max(1, hours));
  if (h < 4) return 0.85;
  if (h >= 12) return 1.4;
  return roundKg(1 + ((h - 4) / 8) * 0.4);
}

export function equalPercents(ids: string[]): Record<string, number> {
  if (ids.length === 0) return {};
  const raw = 100 / ids.length;
  const out: Record<string, number> = {};
  let allocated = 0;
  ids.forEach((id, i) => {
    if (i === ids.length - 1) {
      out[id] = Math.round((100 - allocated) * 10) / 10;
    } else {
      const v = Math.round(raw * 10) / 10;
      out[id] = v;
      allocated += v;
    }
  });
  return out;
}

export function rebalancePercents(
  ids: string[],
  current: Record<string, number>,
  changedId: string,
  nextPct: number,
): Record<string, number> {
  const clamped = Math.min(100, Math.max(0, nextPct));
  if (ids.length === 1) return { [ids[0]]: 100 };
  const others = ids.filter((id) => id !== changedId);
  const rest = 100 - clamped;
  const othersSum = others.reduce((s, id) => s + (current[id] ?? 0), 0);
  const out: Record<string, number> = { [changedId]: Math.round(clamped * 10) / 10 };
  if (othersSum <= 0) {
    const even = rest / others.length;
    others.forEach((id, i) => {
      out[id] = i === others.length - 1
        ? Math.round((100 - Object.values(out).reduce((a, b) => a + b, 0)) * 10) / 10
        : Math.round(even * 10) / 10;
    });
    return out;
  }
  let allocated = out[changedId];
  others.forEach((id, i) => {
    if (i === others.length - 1) {
      out[id] = Math.round((100 - allocated) * 10) / 10;
    } else {
      const v = Math.round(((current[id] ?? 0) / othersSum) * rest * 10) / 10;
      out[id] = v;
      allocated += v;
    }
  });
  return out;
}

function gramsFor(count: number, hunger: Hunger, base: number, hours: number): number {
  return count * base * HUNGER_MUL[hunger] * durationMul(hours);
}

function roundKg(n: number): number {
  return Math.round(n * 100) / 100;
}

function charcoalKg(meatKg: number, hours: number, adults: number): number {
  const floor = adults >= 6 ? 3 : 1.5;
  const raw = meatKg * 0.6 * durationMul(hours);
  return roundKg(Math.max(floor, raw));
}

function beerL(drinkers: number, hours: number): number {
  if (drinkers <= 0) return 0;
  const h = Math.min(12, hours);
  return roundKg(Math.max(1, 0.5 * h * drinkers));
}

export function salGrossoKg(carneKg: number): number {
  const kg = (carneKg * SAL_GROSSO.gPorKgCarne) / 1000;
  const pacotes = Math.ceil(kg / SAL_GROSSO.pacoteKg - 1e-9);
  return Math.max(SAL_GROSSO.minimoKg, pacotes * SAL_GROSSO.pacoteKg);
}

type SoftDrink = 'refrigerante' | 'suco';

/** Picking juice next to soda divides the non-drinkers' volume instead of adding to it. */
export function semAlcool(
  nonDrinkers: number,
  hours: number,
  picked: readonly SoftDrink[],
): { id: SoftDrink; litros: number }[] {
  if (nonDrinkers <= 0 || picked.length === 0) return [];
  const total = SEM_ALCOOL_L_POR_PESSOA * nonDrinkers * durationMul(hours);
  return picked.map((id) => ({ id, litros: roundKg(total / picked.length) }));
}

function waterL(people: number, hours: number): number {
  if (people <= 0) return 0;
  return roundKg(0.3 * people * durationMul(hours));
}

function peopleTotal(input: ChurrascoInput): number {
  return input.homens + input.mulheres + input.criancas;
}

function sideQty(id: SideId, people: number): number {
  switch (id) {
    case 'farofa':
      return roundKg(0.05 * people);
    case 'vinagrete':
      return roundKg(0.04 * people);
    case 'pao':
    case 'pao_de_alho':
    case 'queijo_coalho':
    case 'prato':
      return people;
    case 'gelo':
      return roundKg(0.5 * people);
    case 'copo':
      return people * 2;
  }
}

export function calcularLista(input: ChurrascoInput): Lista {
  const people = peopleTotal(input);
  if (people <= 0) return { ok: false, motivo: 'Informe quanta gente vem.' };
  if (input.horas <= 0) return { ok: false, motivo: 'Informe a duração em horas.' };
  if (input.corteIds.length === 0) return { ok: false, motivo: 'Escolha pelo menos um corte.' };
  if (input.bebidaAlcoolica && (input.quantosBebem < 0 || Number.isNaN(input.quantosBebem))) {
    return { ok: false, motivo: 'Se tem bebida alcoólica, informe quantos bebem.' };
  }
  if (input.bebidaAlcoolica && input.quantosBebem > people) {
    return { ok: false, motivo: 'Quantos bebem não pode passar do total de pessoas.' };
  }

  const carneG =
    gramsFor(input.homens, input.fomeHomem, BASE_G.homem, input.horas) +
    gramsFor(input.mulheres, input.fomeMulher, BASE_G.mulher, input.horas) +
    gramsFor(input.criancas, input.fomeCrianca, BASE_G.crianca, input.horas);
  const carneKg = roundKg(carneG / 1000);

  const percents: Partial<Record<string, number>> =
    input.corteIds.length === 1 ? { [input.corteIds[0]]: 100 } : input.percentuais;
  const pctSum = input.corteIds.reduce((s, id) => s + (percents[id] ?? 0), 0);
  const norm = pctSum > 0 ? pctSum : 100;

  const itens: ListaItem[] = [];
  for (const id of input.corteIds) {
    itens.push(linha(id, roundKg(carneKg * ((percents[id] ?? 0) / norm))));
  }
  for (const id of input.acompanhamentoIds) {
    itens.push(linha(id, sideQty(id, people)));
  }
  itens.push(linha('carvao', charcoalKg(carneKg, input.horas, input.homens + input.mulheres)));
  itens.push(linha('sal_grosso', salGrossoKg(carneKg)));
  if (input.bebidaAlcoolica) {
    itens.push(linha('cerveja', beerL(input.quantosBebem, input.horas)));
  }

  const drinkers = input.bebidaAlcoolica ? input.quantosBebem : 0;
  const nonDrinkers = people - drinkers;
  const softDrinks: SoftDrink[] = [];
  if (input.incluirRefrigerante) softDrinks.push('refrigerante');
  if (input.incluirSuco) softDrinks.push('suco');
  for (const d of semAlcool(nonDrinkers, input.horas, softDrinks)) {
    if (d.litros > 0) itens.push(linha(d.id, d.litros));
  }
  if (input.incluirAgua) {
    const quantidade = waterL(people, input.horas);
    if (quantidade > 0) itens.push(linha('agua', quantidade));
  }

  return { ok: true, carneKg, itens };
}
