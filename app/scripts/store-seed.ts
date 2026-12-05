/// <reference types="node" />
import { calcularLista, equalPercents } from '../src/domain/calculate';
import { EMPTY_SAVED, reduceSaved, serializeSavedFile, type SavedId, type SavedState } from '../src/domain/saved';
import type { ChurrascoInput } from '../src/domain/types';

const BASE: ChurrascoInput = {
  homens: 6,
  mulheres: 5,
  criancas: 2,
  fomeHomem: 'muito',
  fomeMulher: 'medio',
  fomeCrianca: 'medio',
  horas: 6,
  corteIds: ['picanha', 'fraldinha', 'linguica', 'costela'],
  percentuais: {},
  acompanhamentoIds: ['farofa', 'vinagrete', 'pao_de_alho', 'queijo_coalho', 'gelo'],
  bebidaAlcoolica: true,
  quantosBebem: 9,
  incluirRefrigerante: true,
  incluirSuco: false,
  incluirAgua: true,
};

const DAY = 86_400_000;
const NOW = Date.UTC(2026, 11, 4, 15);

const CHURRASCOS: { id: string; nome: string; daysAgo: number; input: ChurrascoInput; comprados: number }[] = [
  { id: 'seedfinal', nome: 'Final do campeonato', daysAgo: 0, input: BASE, comprados: 5 },
  {
    id: 'seedaniver',
    nome: 'Aniversário da Bia',
    daysAgo: 6,
    input: { ...BASE, homens: 8, mulheres: 10, criancas: 6, horas: 4, corteIds: ['picanha', 'maminha', 'frango', 'coracao'] },
    comprados: 0,
  },
  {
    id: 'seedfirma',
    nome: 'Churras da firma',
    daysAgo: 20,
    input: { ...BASE, homens: 14, mulheres: 9, criancas: 0, horas: 8, corteIds: ['alcatra', 'cupim', 'panceta', 'linguica'] },
    comprados: 99,
  },
];

let state: SavedState = EMPTY_SAVED;
for (const c of [...CHURRASCOS].reverse()) {
  const input = { ...c.input, percentuais: equalPercents(c.input.corteIds) };
  const lista = calcularLista(input);
  if (!lista.ok) throw new Error(`${c.nome}: ${lista.motivo}`);
  const id = c.id as SavedId;
  state = reduceSaved(state, { type: 'create', id, nome: c.nome, at: NOW - c.daysAgo * DAY, input, lista });
  for (const item of lista.itens.slice(0, c.comprados)) {
    state = reduceSaved(state, { type: 'setComprado', id, item: item.id, comprado: true });
  }
}
process.stdout.write(serializeSavedFile(state));
