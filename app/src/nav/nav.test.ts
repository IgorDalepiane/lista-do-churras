import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { SavedId } from '../domain/saved';
import { backOutcome, INITIAL_NAV, parseNav, reduceNav, serializeNav, tabDirection, top, type NavAction, type NavState } from './nav';

const A = 'abc123' as SavedId;
const B = 'def456' as SavedId;
const run = (actions: NavAction[], from: NavState = INITIAL_NAV) => actions.reduce(reduceNav, from);

test('o voltar do Android segue a ordem: teclado, tela empilhada, outra aba, passo do assistente, sair', () => {
  const cases: [NavState, boolean, boolean, string][] = [
    [run([{ type: 'push', screen: { name: 'savedEdit', id: A } }]), true, true, 'dismissKeyboard'],
    [run([{ type: 'tab', tab: 'churrascos' }, { type: 'push', screen: { name: 'saved', id: A } }]), false, true, 'pop'],
    [run([{ type: 'tab', tab: 'conteudo' }]), false, true, 'toCalculadora'],
    [INITIAL_NAV, false, true, 'wizardStep'],
    [INITIAL_NAV, false, false, 'exit'],
  ];
  for (const [nav, keyboardVisible, wizardCanStepBack, expected] of cases) {
    assert.equal(backOutcome(nav, { keyboardVisible, wizardCanStepBack }), expected);
  }
});

test('empilhar a mesma tela duas vezes empilha uma vez', () => {
  const once = run([{ type: 'push', screen: { name: 'saved', id: A } }]);
  assert.equal(reduceNav(once, { type: 'push', screen: { name: 'saved', id: A } }), once);
  const two = run([{ type: 'push', screen: { name: 'saved', id: B } }], once);
  assert.deepEqual(two.stack, [{ name: 'saved', id: A }, { name: 'saved', id: B }]);
});

test('voltar desempilha; trocar de aba limpa a pilha', () => {
  const s = run([
    { type: 'push', screen: { name: 'saved', id: A } },
    { type: 'push', screen: { name: 'savedEdit', id: A } },
    { type: 'pop' },
  ]);
  assert.deepEqual(top(s), { name: 'saved', id: A });
  assert.deepEqual(run([{ type: 'tab', tab: 'conteudo' }], s), { tab: 'conteudo', stack: [] });
  assert.equal(reduceNav(INITIAL_NAV, { type: 'pop' }), INITIAL_NAV);
});

test('excluir um churrasco tira da pilha as telas dele', () => {
  const s = run([
    { type: 'tab', tab: 'churrascos' },
    { type: 'push', screen: { name: 'saved', id: A } },
    { type: 'push', screen: { name: 'savedEdit', id: A } },
    { type: 'forgetSaved', id: A },
  ]);
  assert.deepEqual(s, { tab: 'churrascos', stack: [] });
});

test('a última tela volta depois que o app fecha; o que não existe some', () => {
  const s = run([
    { type: 'tab', tab: 'churrascos' },
    { type: 'push', screen: { name: 'saved', id: A } },
    { type: 'push', screen: { name: 'article', slug: 'churrasco-para-20-pessoas' } },
    { type: 'push', screen: { name: 'privacy' } },
    { type: 'push', screen: { name: 'settings' } },
  ]);
  assert.deepEqual(parseNav(serializeNav(s)), s);
  const broken = JSON.stringify({
    v: 1,
    tab: 'churrascos',
    stack: [{ name: 'article', slug: 'nao-existe' }, { name: 'perfil' }, { name: 'saved', id: A }, { name: 'saved', id: 7 }],
  });
  assert.deepEqual(parseNav(broken), { tab: 'churrascos', stack: [{ name: 'saved', id: A }] });
  for (const raw of [null, '{', JSON.stringify({ v: 2, tab: 'conteudo', stack: [] })]) assert.deepEqual(parseNav(raw), INITIAL_NAV);
  assert.equal(parseNav(JSON.stringify({ v: 1, tab: 'perfil', stack: [] })).tab, 'calculadora');
});

test('trocar de aba entra pelo lado da aba de destino na barra', () => {
  assert.equal(tabDirection('calculadora', 'churrascos'), 'forward');
  assert.equal(tabDirection('calculadora', 'conteudo'), 'forward');
  assert.equal(tabDirection('conteudo', 'churrascos'), 'back');
  assert.equal(tabDirection('churrascos', 'calculadora'), 'back');
  assert.equal(tabDirection('churrascos', 'churrascos'), 'none');
});
