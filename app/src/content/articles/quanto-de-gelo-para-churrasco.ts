import type { Guia } from '../model';
import { conta, kg, mostra, porPessoa } from '../conta';

const comGelo = { acompanhamentoIds: ['gelo' as const] };
const gelo = porPessoa('gelo', comGelo);

const PESSOAS = [10, 15, 20, 30, 50, 100] as const;
const tabela = PESSOAS.map((n) => [`${n}`, mostra(conta({ homens: n, ...comGelo }), 'gelo')]);

const artigo: Guia & { slug: 'quanto-de-gelo-para-churrasco' } = {
  slug: 'quanto-de-gelo-para-churrasco',
  tipo: 'guia',
  titulo: 'Quanto de gelo para churrasco por pessoa',
  descricao:
    'Quantos kg de gelo comprar para 10, 20, 30, 50 ou 100 pessoas, e como fazer o gelo durar mais na caixa térmica até o fim do churrasco.',
  buscaAlvo: 'quanto de gelo para churrasco',
  publicado: '2026-12-04',
  atualizado: '2026-12-04',
  corpo: [
    {
      t: 'p',
      text: ['Conte ', { b: `${kg(gelo)} de gelo por pessoa` }, ', adultos e crianças. O gelo serve para gelar as bebidas na caixa térmica e para o copo.'],
    },
    { t: 'tabela', head: ['Pessoas', 'Gelo'], rows: tabela },
    { t: 'p', text: ['Gelo é vendido em sacos de tamanhos diferentes. Some o total e arredonde para cima.'] },
    { t: 'h2', text: 'Como fazer o gelo durar mais' },
    {
      t: 'ul',
      items: [
        ['Coloque as bebidas na geladeira na véspera. Bebida que já chega gelada derrete menos gelo.'],
        ['Encha a caixa térmica. O ar que sobra lá dentro derrete o gelo.'],
        ['Deixe a caixa na sombra e com a tampa fechada.'],
        ['Separe o gelo do copo em outra caixa ou num saco fechado. A água que escorre das latas suja o gelo.'],
        ['Não esvazie a água gelada do fundo da caixa. Ela continua gelando as latas.'],
      ],
    },
    {
      t: 'dica',
      text: [
        'Para gelar latas em poucos minutos, misture gelo, água e um punhado de sal grosso na caixa. A água com sal fica abaixo de zero e encosta na lata inteira.',
      ],
    },
    {
      t: 'p',
      text: [
        'Para saber quanto de bebida vai gelar, veja ',
        { link: 'quanta-cerveja-e-refrigerante-por-pessoa', text: 'quanta cerveja e refrigerante por pessoa' },
        '. O gelo também entra na ',
        { link: 'lista-de-compras-churrasco', text: 'lista de compras do churrasco' },
        '.',
      ],
    },
    { t: 'cta' },
  ],
};

export default artigo;
