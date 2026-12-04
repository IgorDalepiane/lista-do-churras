import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calcularLista } from './calculate';
import {
  carneKg,
  EMPTY_SAVED,
  findSaved,
  nomePadrao,
  parseSavedFile,
  progresso,
  reduceSaved,
  savedLines,
  serializeSavedFile,
  type SavedAction,
  type SavedId,
  type SavedState,
} from './saved';
import type { ChurrascoInput, ListaOk } from './types';

const input: ChurrascoInput = {
  homens: 6,
  mulheres: 4,
  criancas: 0,
  fomeHomem: 'medio',
  fomeMulher: 'medio',
  fomeCrianca: 'medio',
  horas: 4,
  corteIds: ['picanha', 'linguica'],
  percentuais: { picanha: 60, linguica: 40 },
  acompanhamentoIds: ['farofa', 'pao'],
  bebidaAlcoolica: true,
  quantosBebem: 6,
  incluirRefrigerante: true,
  incluirSuco: false,
  incluirAgua: false,
};

function fresh(): ListaOk {
  const l = calcularLista(input);
  assert.ok(l.ok);
  return l;
}

const A = 'abc123' as SavedId;
const B = 'def456' as SavedId;
const create = (id: SavedId, nome = 'Churrasco do Zé', at = 1_000): SavedAction => ({ type: 'create', id, nome, at, input, lista: fresh() });
const run = (actions: SavedAction[], from: SavedState = EMPTY_SAVED) => actions.reduce(reduceSaved, from);
const one = (s: SavedState, id: SavedId = A) => {
  const c = findSaved(s, id);
  assert.ok(c, `churrasco ${id} exists`);
  return c;
};
const line = (s: SavedState, item: string) => savedLines(one(s)).find((l) => l.id === item);

test('salvar guarda a lista calculada, nada marcado', () => {
  const s = run([create(A)]);
  const lines = savedLines(one(s));
  assert.deepEqual(
    lines.map(({ id, nome, quantidade, unidade, secao }) => ({ id, nome, quantidade, unidade, secao })),
    fresh().itens.map((i) => ({ ...i })),
  );
  assert.ok(lines.every((l) => !l.comprado && !l.editado));
  assert.equal(carneKg(one(s)), fresh().carneKg);
});

test('salvar duas vezes com o mesmo id não duplica; outro salvamento vem primeiro', () => {
  const s = run([create(A), create(A, 'Outro nome')]);
  assert.equal(s.churrascos.length, 1);
  assert.equal(one(s).nome, 'Churrasco do Zé');
  assert.deepEqual(run([create(A), create(B)]).churrascos.map((c) => c.id), [B, A]);
});

test('nome vazio vira o nome padrão; renomear vazio mantém o antigo', () => {
  const s = run([create(A, '   ', new Date(2026, 11, 5, 12).getTime())]);
  assert.equal(one(s).nome, 'Churrasco de sáb., 5 dez.');
  assert.equal(one(run([{ type: 'rename', id: A, nome: '  ' }], s)).nome, 'Churrasco de sáb., 5 dez.');
  assert.equal(one(run([{ type: 'rename', id: A, nome: ' Aniversário ' }], s)).nome, 'Aniversário');
});

test('marcar comprado é idempotente e repetir não reescreve', () => {
  const s = run([create(A), { type: 'setComprado', id: A, item: 'picanha', comprado: true }]);
  assert.equal(line(s, 'picanha')?.comprado, true);
  assert.equal(reduceSaved(s, { type: 'setComprado', id: A, item: 'picanha', comprado: true }), s);
  assert.deepEqual(progresso(one(s)), { comprados: 1, total: fresh().itens.length });
});

test('editar a quantidade muda só aquela linha e mantém a marca', () => {
  const s = run([
    create(A),
    { type: 'setComprado', id: A, item: 'farofa', comprado: true },
    { type: 'setQuantidade', id: A, item: 'farofa', quantidade: 2 },
  ]);
  const farofa = line(s, 'farofa');
  assert.equal(farofa?.quantidade, 2);
  assert.equal(farofa?.comprado, true);
  assert.equal(farofa?.editado, true);
  assert.equal(farofa?.calculado, fresh().itens.find((i) => i.id === 'farofa')?.quantidade);
  assert.equal(line(s, 'pao')?.editado, false);
});

test('a carne do card soma as quantidades editadas', () => {
  const s = run([create(A), { type: 'setQuantidade', id: A, item: 'picanha', quantidade: 10 }]);
  const linguica = fresh().itens.find((i) => i.id === 'linguica')?.quantidade ?? 0;
  assert.equal(carneKg(one(s)), Math.round((10 + linguica) * 100) / 100);
});

test('refazer a conta zera edições e marcas e nunca soma', () => {
  const edited = run([
    create(A),
    { type: 'setQuantidade', id: A, item: 'picanha', quantidade: 10 },
    { type: 'setComprado', id: A, item: 'pao', comprado: true },
  ]);
  const once = run([{ type: 'recalcular', id: A }], edited);
  const twice = run([{ type: 'recalcular', id: A }], once);
  for (const s of [once, twice]) {
    assert.deepEqual(
      savedLines(one(s)).map((l) => [l.id, l.quantidade, l.comprado, l.editado]),
      fresh().itens.map((i) => [i.id, i.quantidade, false, false]),
    );
  }
});

test('desmarcar tudo mantém as quantidades', () => {
  const s = run([
    create(A),
    { type: 'setQuantidade', id: A, item: 'pao', quantidade: 20 },
    { type: 'setComprado', id: A, item: 'pao', comprado: true },
    { type: 'desmarcarTudo', id: A },
  ]);
  assert.equal(line(s, 'pao')?.quantidade, 20);
  assert.equal(progresso(one(s)).comprados, 0);
});

test('excluir remove só aquele churrasco', () => {
  const s = run([create(A), create(B), { type: 'remove', id: A }]);
  assert.deepEqual(s.churrascos.map((c) => c.id), [B]);
});

test('ação num churrasco que não existe não muda nada', () => {
  const s = run([create(A)]);
  for (const action of [
    { type: 'setComprado', id: B, item: 'picanha', comprado: true },
    { type: 'setQuantidade', id: A, item: 'cupim', quantidade: 3 },
    { type: 'recalcular', id: B },
    { type: 'remove', id: B },
    { type: 'rename', id: B, nome: 'x' },
  ] satisfies SavedAction[]) {
    assert.equal(reduceSaved(s, action), s, action.type);
  }
});

test('salvar no arquivo e ler de volta dá o mesmo estado', () => {
  const s = run([create(A), create(B, 'Outro', 2_000), { type: 'setQuantidade', id: A, item: 'pao', quantidade: 3 }, { type: 'setComprado', id: B, item: 'picanha', comprado: true }]);
  assert.deepEqual(parseSavedFile(serializeSavedFile(s)), { kind: 'ok', state: s });
});

test('arquivo ausente, quebrado ou de outra versão', () => {
  assert.deepEqual(parseSavedFile(null), { kind: 'missing' });
  assert.deepEqual(parseSavedFile('{'), { kind: 'unreadable' });
  assert.deepEqual(parseSavedFile(JSON.stringify({ v: 2, churrascos: [] })), { kind: 'unreadable' });
  assert.deepEqual(parseSavedFile('[]'), { kind: 'unreadable' });
});

test('um churrasco estragado cai sozinho; item que saiu do catálogo some da lista', () => {
  const doc = JSON.parse(serializeSavedFile(run([create(A), create(B)])));
  doc.churrascos[0].input.horas = 'muitas';
  doc.churrascos[1].itens.push({ id: 'wagyu', q: 1, c: 1, b: false });
  doc.churrascos[1].itens[0].q = -1;
  const parsed = parseSavedFile(JSON.stringify(doc));
  assert.equal(parsed.kind, 'ok');
  if (parsed.kind !== 'ok') return;
  assert.deepEqual(parsed.state.churrascos.map((c) => c.id), [A]);
  const ids = savedLines(parsed.state.churrascos[0]).map((l) => l.id);
  assert.deepEqual(ids, fresh().itens.slice(1).map((i) => i.id));
});

test('nome padrão usa o dia da semana e o mês', () => {
  assert.equal(nomePadrao(new Date(2026, 0, 4, 10).getTime()), 'Churrasco de dom., 4 jan.');
});
