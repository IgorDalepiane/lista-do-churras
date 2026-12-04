import type { Receita } from '../model';
import { conta, porPessoa, qtd } from '../conta';

const PAES = 10;
const comPao = { acompanhamentoIds: ['pao_de_alho' as const] };
const pessoas = Math.floor(PAES / porPessoa('pao_de_alho', comPao));
const vinte = qtd(conta({ homens: 20, ...comPao }), 'pao_de_alho');

const artigo: Receita & { slug: 'pao-de-alho-caseiro' } = {
  slug: 'pao-de-alho-caseiro',
  tipo: 'receita',
  titulo: 'Pão de alho caseiro para churrasco',
  descricao:
    'Receita de pão de alho caseiro com pão francês, manteiga, maionese e parmesão. Na churrasqueira, no forno ou na airfryer.',
  buscaAlvo: 'como fazer pão de alho caseiro',
  publicado: '2026-12-04',
  atualizado: '2026-12-04',
  receita: {
    rendimento: `${PAES} pães (${pessoas} pessoas)`,
    preparoMin: 15,
    cozimentoMin: 20,
    ingredientes: [
      `${PAES} pães franceses, de preferência do dia anterior`,
      '100 g de manteiga em temperatura ambiente',
      '3 colheres (sopa) de maionese',
      '6 dentes de alho espremidos',
      '50 g de queijo parmesão ralado',
      '2 colheres (sopa) de salsinha picada',
      '1 pitada de sal, se a manteiga for sem sal',
      'Papel-alumínio',
    ],
    passos: [
      'Amasse a manteiga com a maionese até virar um creme liso.',
      'Junte o alho, o parmesão, a salsinha e o sal. Misture bem.',
      'Faça 3 ou 4 cortes na diagonal em cada pão, sem chegar até a base.',
      'Recheie os cortes com o creme e passe uma camada fina por cima.',
      'Embrulhe cada pão em papel-alumínio.',
      'Leve à grelha, em altura média, por 10 a 15 minutos, virando na metade.',
      'Abra o papel e deixe mais 3 a 5 minutos na grelha, até a casca ficar crocante.',
    ],
  },
  corpo: [
    {
      t: 'p',
      text: [
        'Pão francês do dia anterior é melhor que o fresco. O miolo mais firme absorve o creme sem desmanchar e a casca fica crocante na brasa.',
      ],
    },
    { t: 'h2', text: 'No forno ou na airfryer' },
    {
      t: 'ul',
      items: [
        [{ b: 'Forno' }, '. 200 °C, sem papel-alumínio, por 10 a 12 minutos, até dourar.'],
        [{ b: 'Airfryer' }, '. 180 °C por 6 a 8 minutos. Não empilhe os pães no cesto.'],
      ],
    },
    {
      t: 'dica',
      text: [
        'Faça o creme na véspera e guarde na geladeira num pote fechado. Tire 30 minutos antes de rechear para amolecer.',
      ],
    },
    { t: 'h2', text: 'Quantos pães de alho por pessoa' },
    {
      t: 'p',
      text: [
        `Conte ${porPessoa('pao_de_alho', comPao)} pão por pessoa. Para 20 pessoas, ${vinte} pães, ou ${Math.ceil(vinte / PAES)} receitas. Ele costuma sair na primeira rodada, junto com a linguiça.`,
      ],
    },
    {
      t: 'p',
      text: [
        'Para completar a mesa, faça o ',
        { link: 'vinagrete-de-churrasco', text: 'vinagrete' },
        ' e a ',
        { link: 'farofa-de-churrasco', text: 'farofa de churrasco' },
        '. O resto das compras está na ',
        { link: 'lista-de-compras-churrasco', text: 'lista de compras do churrasco' },
        '.',
      ],
    },
    { t: 'cta' },
  ],
};

export default artigo;
