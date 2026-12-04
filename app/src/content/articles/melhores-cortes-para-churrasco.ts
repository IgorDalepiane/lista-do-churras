import { CUTS, CUT_GROUP_LABEL, CUT_IDS, type CutGroup, type CutId } from '../../domain/catalog';
import type { Block, Guia, Inline } from '../model';

/** One entry per cut in the calculator. A new cut fails tsc here until it has a description. */
const COMO_ASSAR: Record<CutId, readonly Inline[]> = {
  picanha: [
    'O corte mais pedido. Asse com a capa de gordura, que derrete e dá sabor. Vai inteira no espeto, dobrada em C, ou em bifes de três dedos na grelha. Fatie contra a fibra.',
  ],
  alcatra: ['Macia e magra. Rende bifes grossos ou cubos no espeto. Passa do ponto rápido, então tire da brasa com o centro ainda rosado.'],
  maminha: ['Ponta da alcatra, macia, com uma camada de gordura. Asse inteira em fogo médio e fatie contra a fibra.'],
  fraldinha: ['Fibras longas e muito sabor. Asse inteira em fogo alto e fatie fino contra a fibra. Fatiada a favor da fibra, fica dura.'],
  contrafile: ['Bife com uma faixa de gordura na lateral. Na grelha, em bifes de dois a três dedos. Dê pequenos cortes na gordura para o bife não curvar.'],
  costela: ['Pede fogo baixo e tempo. Asse com o osso virado para a brasa, bem longe do fogo, por 4 a 6 horas. Comece antes de os convidados chegarem.'],
  cupim: ['Tem gordura entremeada que só derrete com tempo. Embrulhe em papel-alumínio, asse longe da brasa por 4 a 6 horas e doure sem o papel no fim.'],
  picanha_suina: ['Corte magro do porco, com capa de gordura. Tempere com alho e limão, asse em fogo médio e fatie como a picanha de boi. Está pronta quando o suco sai claro.'],
  costelinha_suina: [
    'Fica macia no papel-alumínio e ganha cor no fim, direto na grelha. Veja a ',
    { link: 'costelinha-suina-na-churrasqueira', text: 'receita de costelinha suína na churrasqueira' },
    '.',
  ],
  panceta: ['Barriga do porco com pele. Asse em fogo médio com a pele para cima até a carne ficar macia. No fim, vire a pele para a brasa forte para pururucar.'],
  linguica: [
    'Sai primeiro e segura a fome enquanto o resto assa. Fogo médio, sem furar. Veja ',
    { link: 'quanto-de-linguica-por-pessoa', text: 'quanto de linguiça por pessoa' },
    '.',
  ],
  frango: ['Coxa, sobrecoxa e asa aguentam bem a brasa. Peito resseca rápido. Está pronto quando não sai sangue perto do osso.'],
  coracao: ['No espeto, em fogo alto, só com sal grosso. Fica pronto em 15 a 20 minutos.'],
};

const GRUPOS = Object.keys(CUT_GROUP_LABEL) as CutGroup[];

const porGrupo: Block[] = GRUPOS.flatMap((grupo): Block[] => [
  { t: 'h2', text: CUT_GROUP_LABEL[grupo] },
  {
    t: 'ul',
    items: CUT_IDS.filter((id) => CUTS[id].grupo === grupo).map((id) => [{ b: CUTS[id].nome }, '. ', ...COMO_ASSAR[id]]),
  },
]);

const artigo: Guia & { slug: 'melhores-cortes-para-churrasco' } = {
  slug: 'melhores-cortes-para-churrasco',
  tipo: 'guia',
  titulo: 'Melhores cortes para churrasco de boi e de porco',
  descricao:
    'Os melhores cortes de boi e de porco para churrasco, quais vão no espeto e quais vão na grelha, e como assar cada um sem errar o ponto.',
  busca: 'melhores cortes para churrasco',
  publicado: '2026-12-04',
  atualizado: '2026-12-04',
  corpo: [
    {
      t: 'p',
      text: [
        'Um bom churrasco mistura cortes de tempos diferentes. Comece com um que fica pronto rápido, como linguiça ou coração. Depois vem um corte nobre, como picanha ou fraldinha. Se der tempo, inclua um corte de fogo lento, como costela ou cupim.',
      ],
    },
    ...porGrupo,
    { t: 'h2', text: 'Espeto ou grelha?' },
    {
      t: 'ul',
      items: [
        [{ b: 'Espeto' }, '. Picanha inteira, maminha, fraldinha, linguiça, coração e frango em pedaços.'],
        [{ b: 'Grelha' }, '. Bifes de picanha e contrafilé, costelinha, panceta e picanha suína.'],
        [{ b: 'Papel-alumínio, longe da brasa' }, '. Costela, cupim e costelinha na primeira etapa.'],
      ],
    },
    { t: 'h2', text: 'Custo-benefício' },
    {
      t: 'p',
      text: [
        'O preço muda muito de um açougue para outro, então compare o preço por kg antes de fechar a lista. Fraldinha, maminha, linguiça e os cortes de porco costumam custar menos que picanha e contrafilé. Mais ideias em ',
        { link: 'churrasco-barato', text: 'como fazer um churrasco barato' },
        '.',
      ],
    },
    {
      t: 'p',
      text: [
        'Escolheu os cortes? A quantidade de cada um sai do total de carne. Veja ',
        { link: 'quanto-de-carne-por-pessoa', text: 'quanto de carne por pessoa' },
        ' e ',
        { link: 'como-salgar-carne-com-sal-grosso', text: 'como salgar cada corte' },
        '.',
      ],
    },
    { t: 'cta' },
  ],
};

export default artigo;
