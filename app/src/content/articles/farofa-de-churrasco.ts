import type { Receita } from '../model';
import { conta, kg, mostra, porPessoa, qtd } from '../conta';

const FARINHA_G = 500;
const RENDE_G = 700;
const comFarofa = { acompanhamentoIds: ['farofa' as const] };
const gPorPessoa = Math.round(porPessoa('farofa', comFarofa) * 1000);
const pessoas = Math.floor(RENDE_G / gPorPessoa);

/** Flour to buy for `farofaKg` of farofa, rounded up to whole 500 g packs. */
const farinhaKg = (farofaKg: number): number => Math.ceil((farofaKg * 1000 * FARINHA_G) / RENDE_G / 500) * 0.5;

const PESSOAS = [10, 20, 30, 50, 100] as const;
const tabela = PESSOAS.map((n) => {
  const l = conta({ homens: n, ...comFarofa });
  return [`${n}`, mostra(l, 'farofa'), kg(farinhaKg(qtd(l, 'farofa')))];
});

const artigo: Receita & { slug: 'farofa-de-churrasco' } = {
  slug: 'farofa-de-churrasco',
  tipo: 'receita',
  titulo: 'Farofa de churrasco com bacon',
  descricao:
    'Receita de farofa de churrasco simples com bacon, cebola e manteiga, soltinha e dourada, e quanto fazer para 20, 30, 50 ou 100 pessoas.',
  busca: 'farofa para churrasco simples',
  publicado: '2026-12-04',
  atualizado: '2026-12-04',
  receita: {
    rendimento: `cerca de ${RENDE_G} g (${pessoas} pessoas)`,
    preparoMin: 10,
    cozimentoMin: 20,
    ingredientes: [
      `${FARINHA_G} g de farinha de mandioca crua ou torrada`,
      '150 g de bacon em cubos pequenos',
      '1 cebola média picada',
      '3 dentes de alho picados',
      '3 colheres (sopa) de manteiga',
      '2 colheres (sopa) de cheiro-verde picado',
      'Sal a gosto',
    ],
    passos: [
      'Numa frigideira grande, em fogo médio, frite o bacon sem óleo até dourar.',
      'Junte a manteiga e a cebola. Refogue até a cebola ficar dourada.',
      'Junte o alho e mexa por 1 minuto, sem deixar queimar.',
      'Abaixe o fogo e junte a farinha aos poucos, mexendo sempre.',
      'Continue mexendo por 5 a 8 minutos, até a farinha ficar soltinha e cheirosa. Com farinha crua, até dourar.',
      'Prove e acerte o sal. O bacon já é salgado, então coloque pouco.',
      'Desligue o fogo e misture o cheiro-verde.',
    ],
  },
  corpo: [
    {
      t: 'p',
      text: [
        'Farinha crua fica mais crocante, mas pede mais tempo de panela. Farinha torrada fica pronta em menos tempo e é mais difícil de queimar. As duas funcionam na mesma receita.',
      ],
    },
    { t: 'h2', text: 'Variações' },
    {
      t: 'ul',
      items: [
        [{ b: 'Com ovo' }, '. Antes da farinha, quebre 2 ovos na frigideira e mexa até cozinharem.'],
        [{ b: 'Com linguiça' }, '. Troque o bacon por 200 g de linguiça calabresa em cubos.'],
        [{ b: 'Sem carne' }, '. Troque o bacon por mais 2 colheres (sopa) de manteiga e junte 1 cenoura ralada com a cebola.'],
      ],
    },
    { t: 'h2', text: 'Farofa para 20, 30, 50 ou 100 pessoas' },
    {
      t: 'p',
      text: [`Conte ${gPorPessoa} g de farofa por pessoa. A coluna da farinha arredonda para pacotes de 500 g.`],
    },
    { t: 'tabela', head: ['Pessoas', 'Farofa', 'Farinha de mandioca'], rows: tabela },
    {
      t: 'dica',
      text: ['Para mais de uma receita, faça uma leva de cada vez. Com farinha demais na frigideira, a do fundo queima antes de a de cima torrar.'],
    },
    {
      t: 'p',
      text: [
        'Na mesa, a farofa acompanha o ',
        { link: 'vinagrete-de-churrasco', text: 'vinagrete' },
        ' e o ',
        { link: 'pao-de-alho-caseiro', text: 'pão de alho' },
        '. Para o resto das compras, veja a ',
        { link: 'lista-de-compras-churrasco', text: 'lista de compras do churrasco' },
        '.',
      ],
    },
    { t: 'cta' },
  ],
};

export default artigo;
