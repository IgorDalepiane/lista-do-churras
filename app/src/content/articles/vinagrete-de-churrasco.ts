import type { Receita } from '../model';
import { conta, mostra, porPessoa, qtd } from '../conta';

const RENDE_G = 750;
/** A tablespoon of vinagrete, drained. */
const COLHER_SOPA_G = 15;
const comVinagrete = { acompanhamentoIds: ['vinagrete' as const] };
const gPorPessoa = Math.round(porPessoa('vinagrete', comVinagrete) * 1000);
const pessoas = Math.floor(RENDE_G / gPorPessoa);

const PESSOAS = [10, 20, 30, 50] as const;
const tabela = PESSOAS.map((n) => {
  const l = conta({ homens: n, ...comVinagrete });
  return [`${n}`, mostra(l, 'vinagrete'), `${Math.ceil((qtd(l, 'vinagrete') * 1000) / RENDE_G)}`];
});

const artigo: Receita & { slug: 'vinagrete-de-churrasco' } = {
  slug: 'vinagrete-de-churrasco',
  tipo: 'receita',
  titulo: 'Vinagrete de churrasco simples',
  descricao:
    'Receita de vinagrete simples com tomate, cebola, pimentão e cheiro-verde, que não fica aguado, e quanto fazer para 10, 20 ou 50 pessoas.',
  busca: 'vinagrete receita',
  publicado: '2026-12-04',
  atualizado: '2026-12-04',
  receita: {
    rendimento: `cerca de ${RENDE_G} g (${pessoas} pessoas)`,
    preparoMin: 20,
    cozimentoMin: 0,
    ingredientes: [
      '4 tomates maduros e firmes (cerca de 500 g)',
      '1 cebola média',
      '1/2 pimentão verde',
      '1/2 maço de cheiro-verde (salsinha e cebolinha)',
      '4 colheres (sopa) de vinagre de vinho branco ou de maçã',
      '4 colheres (sopa) de azeite',
      '1 colher (chá) de sal',
      'Pimenta-do-reino a gosto',
    ],
    passos: [
      'Corte os tomates ao meio e tire as sementes com uma colher.',
      'Corte o tomate em cubos pequenos, do tamanho de um grão de milho.',
      'Pique a cebola e o pimentão no mesmo tamanho do tomate.',
      'Pique o cheiro-verde.',
      'Misture tudo numa tigela com o vinagre, o azeite e a pimenta. Não coloque o sal ainda.',
      'Leve à geladeira por pelo menos 30 minutos.',
      'Na hora de servir, junte o sal e misture.',
    ],
  },
  corpo: [
    {
      t: 'p',
      text: [
        'Vinagrete fica aguado por causa da semente do tomate e do sal colocado cedo. Tire as sementes e deixe o sal para a hora de servir, porque o sal puxa a água dos legumes.',
      ],
    },
    {
      t: 'dica',
      text: [
        'Para cebola menos ardida, deixe a cebola picada de molho em água gelada por 10 minutos e escorra bem antes de misturar.',
      ],
    },
    { t: 'h2', text: 'Quanto vinagrete fazer' },
    {
      t: 'p',
      text: [`Conte ${gPorPessoa} g por pessoa, cerca de ${Math.round(gPorPessoa / COLHER_SOPA_G)} colheres de sopa.`],
    },
    { t: 'tabela', head: ['Pessoas', 'Vinagrete', 'Receitas'], rows: tabela },
    { t: 'h2', text: 'Variações' },
    {
      t: 'ul',
      items: [
        [{ b: 'Vinagrete de abacaxi' }, '. Troque metade do tomate por abacaxi em cubos. Combina com cortes de porco.'],
        [{ b: 'Vinagrete de manga' }, '. Troque metade do tomate por manga firme em cubos e use suco de limão no lugar do vinagre.'],
        [{ b: 'Com pimenta' }, '. Junte 1 pimenta dedo-de-moça sem sementes, picada fino.'],
      ],
    },
    {
      t: 'p',
      text: [
        'Vinagrete vai bem com o ',
        { link: 'pao-de-alho-caseiro', text: 'pão de alho' },
        ', com a ',
        { link: 'farofa-de-churrasco', text: 'farofa' },
        ' e com a ',
        { link: 'costelinha-suina-na-churrasqueira', text: 'costelinha suína' },
        '.',
      ],
    },
    { t: 'cta' },
  ],
};

export default artigo;
