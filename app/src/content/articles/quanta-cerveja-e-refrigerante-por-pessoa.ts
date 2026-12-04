import type { Guia } from '../model';
import { PADRAO, conta, litros, mostra, porPessoa, qtd } from '../conta';

const LATA_L = 0.35;
const latas = (l: number): number => Math.ceil(l / LATA_L);

const bebe = (horas: number) => ({ horas, bebidaAlcoolica: true, quantosBebem: 100 });
const naoBebe = (horas: number) => ({ horas, incluirRefrigerante: true });

const HORAS = [3, 4, 5, 6, 8] as const;
const tabela = HORAS.map((horas) => {
  const cerveja = porPessoa('cerveja', bebe(horas));
  return [
    `${horas} horas`,
    `${litros(cerveja)} (${latas(cerveja)} latas)`,
    litros(porPessoa('refrigerante', naoBebe(horas))),
    litros(porPessoa('agua', { horas, incluirAgua: true })),
  ];
});

const cerveja4 = porPessoa('cerveja', bebe(PADRAO.horas));
const refri4 = porPessoa('refrigerante', naoBebe(PADRAO.horas));

const so = conta({ mulheres: 10, incluirRefrigerante: true });
const comSuco = conta({ mulheres: 10, incluirRefrigerante: true, incluirSuco: true });

const exemploInput = {
  homens: 8,
  mulheres: 8,
  criancas: 4,
  horas: 5,
  bebidaAlcoolica: true,
  quantosBebem: 12,
  incluirRefrigerante: true,
  incluirSuco: true,
  incluirAgua: true,
};
const exemplo = conta(exemploInput);

const artigo: Guia & { slug: 'quanta-cerveja-e-refrigerante-por-pessoa' } = {
  slug: 'quanta-cerveja-e-refrigerante-por-pessoa',
  tipo: 'guia',
  titulo: 'Quanta cerveja e refrigerante por pessoa',
  descricao:
    'Litros e latas de cerveja por pessoa que bebe, refrigerante e suco para quem não bebe e água para todos. Tabela por duração do churrasco.',
  buscaAlvo: 'quanto de cerveja por pessoa churrasco',
  publicado: '2026-12-04',
  atualizado: '2026-12-04',
  corpo: [
    {
      t: 'p',
      text: [
        `Num churrasco de ${PADRAO.horas} horas, conte `,
        { b: `${litros(cerveja4)} de cerveja por pessoa que bebe` },
        `, ou ${latas(cerveja4)} latas de 350 ml. Para quem não bebe, `,
        { b: `${litros(refri4)} de refrigerante` },
        '.',
      ],
    },
    {
      t: 'p',
      text: [
        'A conta separa quem bebe de quem não bebe. Quem toma cerveja não entra no refrigerante. Quem não bebe, criança incluída, entra. Somar as duas bebidas para todo mundo é o jeito mais rápido de sobrar um engradado.',
      ],
    },
    { t: 'h2', text: 'Tabela por duração do churrasco' },
    {
      t: 'tabela',
      head: ['Duração', 'Cerveja, por quem bebe', 'Refrigerante, por quem não bebe', 'Água, por pessoa'],
      rows: tabela,
    },
    {
      t: 'p',
      text: ['A cerveja cresce a cada hora de churrasco. Para garrafa de 600 ml, divida os litros por 0,6.'],
    },
    { t: 'h2', text: 'Refrigerante e suco juntos não dobram a bebida' },
    {
      t: 'p',
      text: [
        `Quem não bebe toma uma quantidade só, seja de refrigerante ou de suco. Para 10 mulheres que não bebem, a lista pede ${mostra(so, 'refrigerante')} de refrigerante. Com suco também, fica ${mostra(comSuco, 'refrigerante')} de refrigerante e ${mostra(comSuco, 'suco')} de suco. O total é o mesmo.`,
      ],
    },
    { t: 'h2', text: 'Exemplo: 20 pessoas, 5 horas' },
    {
      t: 'p',
      text: ['8 homens, 8 mulheres e 4 crianças. 12 adultos bebem cerveja. Na mesa tem refrigerante, suco e água.'],
    },
    {
      t: 'ul',
      items: [
        [{ b: 'Cerveja' }, `, ${mostra(exemplo, 'cerveja')}, cerca de ${latas(qtd(exemplo, 'cerveja'))} latas.`],
        [{ b: 'Refrigerante' }, `, ${mostra(exemplo, 'refrigerante')}.`],
        [{ b: 'Suco' }, `, ${mostra(exemplo, 'suco')}.`],
        [{ b: 'Água' }, `, ${mostra(exemplo, 'agua')}.`],
      ],
    },
    {
      t: 'p',
      text: [
        'Bebida gelada pede gelo. Veja ',
        { link: 'quanto-de-gelo-para-churrasco', text: 'quanto de gelo comprar' },
        ' e junte tudo na ',
        { link: 'lista-de-compras-churrasco', text: 'lista de compras do churrasco' },
        '.',
      ],
    },
    {
      t: 'faq',
      items: [
        {
          q: 'Quantas latas de cerveja por pessoa?',
          a: [`Em ${PADRAO.horas} horas, ${latas(cerveja4)} latas de 350 ml por pessoa que bebe. Em 6 horas, ${latas(porPessoa('cerveja', bebe(6)))} latas.`],
        },
        {
          q: 'Quanto de refrigerante por pessoa em festa infantil?',
          a: [`Criança não bebe cerveja, então conta toda no refrigerante. Em ${PADRAO.horas} horas, ${litros(refri4)} por criança.`],
        },
      ],
    },
    { t: 'cta' },
  ],
};

export default artigo;
