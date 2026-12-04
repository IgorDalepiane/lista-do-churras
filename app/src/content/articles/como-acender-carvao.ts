import type { Guia } from '../model';
import { PADRAO, conta, meioAMeio, mostra } from '../conta';

const dez = conta(meioAMeio(10));

const artigo: Guia & { slug: 'como-acender-carvao' } = {
  slug: 'como-acender-carvao',
  tipo: 'guia',
  titulo: 'Como acender carvão na churrasqueira',
  descricao:
    'Passo a passo para acender carvão com álcool em gel, acendedor ou jornal, quanto tempo esperar a brasa e como evitar fumaça e fogo apagando.',
  buscaAlvo: 'como acender carvão na churrasqueira',
  publicado: '2026-12-04',
  atualizado: '2026-12-04',
  corpo: [
    {
      t: 'p',
      text: [
        'Carvão bom para assar está coberto de cinza branca e não solta chama. Do fósforo até esse ponto leva de 20 a 30 minutos. Acenda antes de temperar a carne.',
      ],
    },
    { t: 'h2', text: 'Passo a passo' },
    {
      t: 'ol',
      items: [
        ['Limpe a cinza do último churrasco. Cinza no fundo tampa a passagem de ar.'],
        ['Faça um monte de carvão em forma de pirâmide, com os pedaços maiores embaixo.'],
        ['Coloque o acendedor no pé do monte: duas ou três colheres de álcool em gel, dois tabletes de acendedor ou duas folhas de jornal torcidas.'],
        ['Acenda por baixo. Não mexa no monte nos primeiros 10 minutos.'],
        ['Quando a chama baixar e os pedaços de cima ficarem vermelhos, abane para espalhar o fogo.'],
        ['Com o carvão coberto de cinza branca, espalhe a brasa embaixo da área onde a carne vai ficar.'],
      ],
    },
    { t: 'h2', text: 'Com o que acender' },
    {
      t: 'ul',
      items: [
        [{ b: 'Álcool em gel' }, '. O mais comum. Coloque antes de acender, nunca sobre brasa.'],
        [{ b: 'Acendedor em tablete' }, '. Queima por vários minutos sem cheiro forte. É o mais fácil para quem acende pouco.'],
        [{ b: 'Jornal' }, '. Funciona, mas solta cinza leve que voa na carne. Torça as folhas para queimarem devagar.'],
        [{ b: 'Chaminé acendedora' }, '. Um cilindro de metal com o carvão em cima e o papel embaixo. Acende tudo por igual e sem abanar.'],
      ],
    },
    {
      t: 'dica',
      text: [
        'Nunca jogue álcool líquido em carvão aceso. A chama sobe pelo jato até a garrafa. Gasolina, querosene e thinner também ficam fora. Além do risco, deixam gosto na carne.',
      ],
    },
    { t: 'h2', text: 'Como acender carvão sem fumaça' },
    {
      t: 'ul',
      items: [
        ['Use carvão seco. Saco que tomou chuva solta fumaça e estala.'],
        ['Use pouco papel. A maior parte da fumaça vem dele, não do carvão.'],
        ['Espere a brasa ficar branca antes de pôr a carne. A fumaça do começo é do acendimento.'],
      ],
    },
    { t: 'h2', text: 'O fogo apagou?' },
    {
      t: 'p',
      text: [
        'Quase sempre é falta de ar. Afaste os pedaços, retire a cinza de baixo e abane. Para repor carvão no meio do churrasco, coloque os pedaços novos na lateral da brasa acesa e puxe para o centro quando pegarem.',
      ],
    },
    { t: 'h2', text: 'Quanto carvão acender' },
    {
      t: 'p',
      text: [
        `Acenda uma parte e guarde o resto para repor. Para 5 homens e 5 mulheres em ${PADRAO.horas} horas, a lista pede ${mostra(dez, 'carvao')} no total. A conta para outros tamanhos está em `,
        { link: 'quanto-de-carvao-para-churrasco', text: 'quanto de carvão para churrasco' },
        '. Com a brasa pronta, é hora de ',
        { link: 'como-salgar-carne-com-sal-grosso', text: 'salgar a carne' },
        '.',
      ],
    },
    { t: 'cta' },
  ],
};

export default artigo;
