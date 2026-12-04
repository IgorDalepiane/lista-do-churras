import assert from 'node:assert/strict';
import { test } from 'node:test';
import { groupItens, listaTexto, parseQuantidade } from './format';
import type { ListaItem } from './types';

test('lista agrupa carne, mesa, fogo e sal, e bebida nessa ordem', () => {
  const itens: ListaItem[] = [
    { id: 'cerveja', nome: 'Cerveja', quantidade: 8, unidade: 'L', secao: 'bebida' },
    { id: 'picanha', nome: 'Picanha', quantidade: 2, unidade: 'kg', secao: 'carne' },
    { id: 'carvao', nome: 'Carvão', quantidade: 3, unidade: 'kg', secao: 'basico' },
    { id: 'pao', nome: 'Pão', quantidade: 6, unidade: 'un', secao: 'acompanhamento' },
  ];
  const groups = groupItens(itens);
  assert.deepEqual(
    groups.map((g) => g.secao),
    ['carne', 'acompanhamento', 'basico', 'bebida'],
  );
});

test('o texto compartilhado agrupa por seção, soma a carne e marca o que já foi comprado', () => {
  const texto = listaTexto({
    titulo: 'Churrasco do Zé',
    meta: '12 pessoas · 6 h de fogo',
    itens: [
      { id: 'picanha', nome: 'Picanha', quantidade: 1.5, unidade: 'kg', secao: 'carne' },
      { id: 'linguica', nome: 'Linguiça', quantidade: 1.2, unidade: 'kg', secao: 'carne', comprado: true },
      { id: 'pao_de_alho', nome: 'Pão de alho', quantidade: 6, unidade: 'un', secao: 'acompanhamento' },
    ],
  });
  assert.equal(
    texto,
    [
      '🔥 Churrasco do Zé',
      '12 pessoas · 6 h de fogo',
      '',
      '🥩 Carne · 2,7 kg',
      '• Picanha: 1,5 kg',
      '✅ Linguiça: 1,2 kg',
      '',
      '🥗 Mesa',
      '• Pão de alho: 6 un',
      '',
      'Feito com Lista do Churras',
      'https://play.google.com/store/apps/details?id=com.listadochurras.app',
    ].join('\n'),
  );
});

test('quantidade digitada aceita vírgula ou ponto, zero, e unidade inteira', () => {
  assert.equal(parseQuantidade('1,5', 'kg'), 1.5);
  assert.equal(parseQuantidade(' 2.25 ', 'L'), 2.25);
  assert.equal(parseQuantidade('0', 'kg'), 0);
  assert.equal(parseQuantidade('12', 'un'), 12);
  for (const [text, unidade] of [['', 'kg'], ['-1', 'kg'], ['abc', 'kg'], ['1,5', 'un'], ['1000', 'kg'], ['1,2,3', 'kg']] as const) {
    assert.equal(parseQuantidade(text, unidade), null, `${text} ${unidade}`);
  }
});
