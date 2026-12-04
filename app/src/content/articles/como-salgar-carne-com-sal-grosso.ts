import { SAL_GROSSO } from '../../domain/catalog';
import { salGrossoKg } from '../../domain/calculate';
import type { Guia } from '../model';
import { PADRAO, conta, kg, meioAMeio, mostra } from '../conta';

const PESSOAS = [6, 10, 20, 30, 50, 100] as const;
const tabela = PESSOAS.map((n) => {
  const l = conta(meioAMeio(n));
  return [`${n}`, kg(l.carneKg), mostra(l, 'sal_grosso')];
});

const minimo = kg(SAL_GROSSO.minimoKg);
const passo = SAL_GROSSO.passoKg * 1000;

const artigo: Guia & { slug: 'como-salgar-carne-com-sal-grosso' } = {
  slug: 'como-salgar-carne-com-sal-grosso',
  tipo: 'guia',
  titulo: 'Como salgar carne com sal grosso no churrasco',
  descricao:
    'Quando salgar, quanto sal grosso comprar por kg de carne e como salgar picanha, costela, linguiça e frango. Com tabela por número de pessoas.',
  buscaAlvo: 'sal grosso churrasco',
  publicado: '2026-12-04',
  atualizado: '2026-12-04',
  corpo: [
    {
      t: 'p',
      text: [
        'Para corte grande, como picanha inteira, costela e maminha, salgue com sal grosso na hora de levar à churrasqueira. Para bifes, use sal grosso batido ou sal de parrilla, que tem grão menor e gruda por igual.',
      ],
    },
    { t: 'h2', text: 'Como salgar' },
    {
      t: 'ol',
      items: [
        ['Tire a carne da geladeira uns 20 minutos antes, para não ir gelada para o fogo.'],
        ['Seque a superfície com papel-toalha. Sal gruda melhor em carne seca.'],
        ['Espalhe o sal grosso por todos os lados, com mais cuidado na gordura. Uma camada que cubra a carne sem empilhar.'],
        ['Leve à churrasqueira em seguida.'],
        ['Antes de fatiar, bata a carne com as costas da faca para tirar o excesso de sal.'],
      ],
    },
    {
      t: 'dica',
      text: [
        'Salgar 5 a 30 minutos antes é o pior momento. O sal puxa água para fora e a carne vai molhada para a grelha. Ou salgue na hora, ou com 40 minutos ou mais de antecedência, quando o líquido já voltou para dentro.',
      ],
    },
    { t: 'h2', text: 'Sal em cada corte' },
    {
      t: 'ul',
      items: [
        [{ b: 'Picanha, maminha e fraldinha inteiras' }, '. Sal grosso na hora, mais carregado na gordura.'],
        [{ b: 'Bifes de picanha e contrafilé' }, '. Sal grosso batido ou de parrilla, dos dois lados, na hora.'],
        [{ b: 'Costela e cupim' }, '. Sal grosso com algumas horas de antecedência. São cortes grossos e o sal precisa de tempo para entrar.'],
        [{ b: 'Linguiça' }, '. Não precisa de sal. Já vem temperada.'],
        [{ b: 'Frango e cortes de porco' }, '. Tempero com sal, alho e limão uma hora antes, ou na véspera, na geladeira.'],
      ],
    },
    { t: 'h2', text: 'Quanto sal grosso comprar' },
    {
      t: 'p',
      text: [
        'Conte ',
        { b: `${SAL_GROSSO.gPorKgCarne} g de sal grosso por kg de carne` },
        `, com no mínimo ${minimo}. Sal grosso é vendido em pacotes, então a lista arredonda para cima em múltiplos de ${passo} g. Parte do sal cai na brasa ou sai na batida antes de fatiar, por isso a conta passa do que fica na carne.`,
      ],
    },
    { t: 'p', text: [`Metade homens, metade mulheres, fome média, ${PADRAO.horas} horas:`] },
    { t: 'tabela', head: ['Pessoas', 'Carne', 'Sal grosso'], rows: tabela },
    {
      t: 'p',
      text: [
        `Se você já sabe o total de carne, 10 kg pedem ${kg(salGrossoKg(10))}, 20 kg pedem ${kg(salGrossoKg(20))} e 30 kg pedem ${kg(salGrossoKg(30))}.`,
      ],
    },
    {
      t: 'p',
      text: [
        'Veja como assar cada corte em ',
        { link: 'melhores-cortes-para-churrasco', text: 'melhores cortes para churrasco' },
        '. O sal grosso também entra na ',
        { link: 'lista-de-compras-churrasco', text: 'lista de compras do churrasco' },
        '.',
      ],
    },
    { t: 'cta' },
  ],
};

export default artigo;
