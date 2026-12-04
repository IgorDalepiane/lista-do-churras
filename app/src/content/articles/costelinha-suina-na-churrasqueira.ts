import type { Receita } from '../model';
import { gPorPessoa } from '../conta';

const COSTELINHA_KG = 2;
const homens = Math.floor((COSTELINHA_KG * 1000) / gPorPessoa('homens'));
const mulheres = Math.floor((COSTELINHA_KG * 1000) / gPorPessoa('mulheres'));

const artigo: Receita & { slug: 'costelinha-suina-na-churrasqueira' } = {
  slug: 'costelinha-suina-na-churrasqueira',
  tipo: 'receita',
  titulo: 'Costelinha suína na churrasqueira',
  descricao:
    'Costelinha suína na churrasqueira com tempero de alho e limão, papel-alumínio para amaciar e brasa no fim para dourar. Com ou sem barbecue.',
  buscaAlvo: 'costelinha suína na churrasqueira',
  publicado: '2026-12-04',
  atualizado: '2026-12-04',
  receita: {
    rendimento: `${COSTELINHA_KG} kg (${homens} a ${mulheres} adultos)`,
    preparoMin: 20,
    cozimentoMin: 110,
    ingredientes: [
      `${COSTELINHA_KG} kg de costelinha suína em ripas`,
      '6 dentes de alho amassados',
      'Suco de 2 limões',
      '2 colheres (sopa) rasas de sal',
      '1 colher (sopa) de páprica defumada',
      '1 colher (chá) de pimenta-do-reino',
      '3 colheres (sopa) de azeite',
      'Papel-alumínio',
      'Molho barbecue, opcional',
    ],
    passos: [
      'Do lado dos ossos, solte a película branca com a ponta de uma faca e puxe com papel-toalha.',
      'Misture o alho, o limão, o sal, a páprica, a pimenta e o azeite.',
      'Espalhe o tempero nos dois lados da costelinha.',
      'Deixe na geladeira por pelo menos 2 horas, ou de um dia para o outro.',
      'Embrulhe cada ripa em duas camadas de papel-alumínio, bem fechadas.',
      'Leve à grelha na altura mais alta, longe da brasa, por 1 hora e 20 minutos. Vire a cada 30 minutos.',
      'Abra o papel. Asse a costelinha direto na grelha, em altura média, por 10 a 15 minutos de cada lado, até dourar.',
      'Se usar barbecue, pincele nos últimos 10 minutos, para o molho não queimar.',
      'Descanse 5 minutos e corte entre os ossos.',
    ],
  },
  corpo: [
    {
      t: 'p',
      text: [
        'O papel-alumínio cozinha a costelinha no próprio vapor e deixa a carne macia. A brasa do fim dá a cor e a casquinha. Pular a primeira etapa deixa a carne dura. Pular a segunda deixa a costelinha pálida.',
      ],
    },
    {
      t: 'p',
      text: [
        'Está pronta quando a carne recua e deixa a ponta dos ossos à mostra, e um osso gira com facilidade quando você torce.',
      ],
    },
    { t: 'h2', text: 'Costelinha a bafo' },
    {
      t: 'p',
      text: [
        'Em churrasqueira com tampa, dispense o papel-alumínio. Deixe a brasa de um lado e a costelinha do outro, feche a tampa e asse por 1 hora e meia a 2 horas. Termine em cima da brasa para dourar.',
      ],
    },
    {
      t: 'dica',
      text: [
        'Para ganhar tempo no dia, faça a etapa do papel-alumínio na véspera, deixe esfriar e guarde na geladeira. No churrasco, é só dourar na grelha por 15 minutos de cada lado.',
      ],
    },
    { t: 'h2', text: 'Quanto comprar' },
    {
      t: 'p',
      text: [
        `Com fome média, ${COSTELINHA_KG} kg servem ${homens} homens ou ${mulheres} mulheres quando a costelinha é a única carne. O peso inclui o osso, então para turma que come bem, conte muita fome. Num churrasco com outros cortes, ela entra como uma parte do total. Veja `,
        { link: 'quanto-de-carne-por-pessoa', text: 'quanto de carne por pessoa' },
        ' e os outros ',
        { link: 'melhores-cortes-para-churrasco', text: 'cortes de porco para churrasco' },
        '. Para acompanhar, ',
        { link: 'vinagrete-de-churrasco', text: 'vinagrete com abacaxi' },
        ' combina bem com porco.',
      ],
    },
    { t: 'cta' },
  ],
};

export default artigo;
