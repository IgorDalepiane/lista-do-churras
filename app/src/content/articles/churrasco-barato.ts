import { HUNGER_MUL } from '../../domain/catalog';
import { formatQty } from '../../domain/format';
import type { Guia } from '../model';
import { PADRAO, conta, fome, kg, meioAMeio, mostra, qtd } from '../conta';

const dez = meioAMeio(10);
const medio = conta(dez);
const muito = conta({ ...dez, ...fome('muito') });
const muitaPct = Math.round((HUNGER_MUL.muito - 1) * 100);

const misto = conta({ ...dez, corteIds: ['picanha', 'linguica'], percentuais: { picanha: 50, linguica: 50 } });

const todosBebem = conta({ ...meioAMeio(20), bebidaAlcoolica: true, quantosBebem: 20 });
const quemBebe = conta({ ...meioAMeio(20), bebidaAlcoolica: true, quantosBebem: 12 });

const extras = conta({ ...meioAMeio(20), acompanhamentoIds: ['pao_de_alho', 'queijo_coalho'] });

const economico = conta({
  ...dez,
  corteIds: ['linguica', 'frango', 'fraldinha'],
  percentuais: { linguica: 40, frango: 30, fraldinha: 30 },
  acompanhamentoIds: ['farofa', 'vinagrete', 'pao'],
});
const tabela = economico.itens.map((i) => [i.nome, formatQty(i.quantidade, i.unidade)]);

const artigo: Guia & { slug: 'churrasco-barato' } = {
  slug: 'churrasco-barato',
  tipo: 'guia',
  titulo: 'Churrasco barato: onde economizar sem faltar carne',
  descricao:
    'Como fazer um churrasco barato para 10 ou 20 pessoas. Compre a carne certa, troque cortes, ajuste a bebida e saiba o que cortar primeiro.',
  buscaAlvo: 'churrasco barato para 10 pessoas',
  publicado: '2026-12-04',
  atualizado: '2026-12-04',
  corpo: [
    {
      t: 'p',
      text: [
        'O maior gasto de um churrasco é a carne, e o maior desperdício é a carne que sobra. Economizar começa por comprar a quantidade certa. Depois vem a troca de cortes.',
      ],
    },
    { t: 'h2', text: 'Compre para a fome real' },
    {
      t: 'p',
      text: [
        `Comprar para muita fome "por garantia" põe ${muitaPct}% a mais de carne no carrinho. Para 5 homens e 5 mulheres em ${PADRAO.horas} horas, são ${kg(medio.carneKg)} com fome média e ${kg(muito.carneKg)} com muita fome. Escolha a fome por grupo e só aumente o grupo que come mais.`,
      ],
    },
    { t: 'h2', text: 'Divida a carne com cortes mais em conta' },
    {
      t: 'p',
      text: [
        `O total de carne não muda quando você troca o corte. Num churrasco só de picanha para 10 pessoas, são ${kg(medio.carneKg)} de picanha. Com metade em linguiça, ${mostra(misto, 'picanha')} de picanha e ${mostra(misto, 'linguica')} de linguiça.`,
      ],
    },
    {
      t: 'p',
      text: [
        'Linguiça, frango, coração, fraldinha e os cortes de porco costumam custar menos por kg que picanha. Os preços mudam de um açougue para outro, então compare o preço por kg no balcão antes de decidir. Veja como assar cada um em ',
        { link: 'melhores-cortes-para-churrasco', text: 'melhores cortes para churrasco' },
        '.',
      ],
    },
    { t: 'h2', text: 'Cerveja só para quem bebe' },
    {
      t: 'p',
      text: [
        `Conte quem bebe de verdade. Para 20 adultos em ${PADRAO.horas} horas, comprar cerveja para todos dá ${mostra(todosBebem, 'cerveja')}. Se 12 bebem, ${mostra(quemBebe, 'cerveja')}. Refrigerante e suco juntos não aumentam o volume, só dividem. Veja `,
        { link: 'quanta-cerveja-e-refrigerante-por-pessoa', text: 'quanta bebida por pessoa' },
        '.',
      ],
    },
    { t: 'h2', text: 'O que cortar primeiro' },
    {
      t: 'ol',
      items: [
        [`Extras contados por pessoa. Pão de alho e queijo coalho entram um por pessoa. Para 20 pessoas, são ${qtd(extras, 'pao_de_alho')} pães de alho e ${qtd(extras, 'queijo_coalho')} espetos de queijo coalho.`],
        ['Variedade de cortes nobres. Um corte nobre e linguiça bastam.'],
        ['Cerveja contada para quem não bebe.'],
        ['Farofa e vinagrete prontos. Feitos em casa saem mais em conta. Veja a ', { link: 'farofa-de-churrasco', text: 'farofa' }, ' e o ', { link: 'vinagrete-de-churrasco', text: 'vinagrete' }, '.'],
      ],
    },
    {
      t: 'p',
      text: ['Não corte a quantidade de carne abaixo da fome do grupo, nem o carvão abaixo do mínimo. Faltar carne no meio do churrasco sai mais caro que qualquer economia.'],
    },
    { t: 'h2', text: 'Exemplo: churrasco econômico para 10 pessoas' },
    {
      t: 'p',
      text: [`5 homens e 5 mulheres, fome média, ${PADRAO.horas} horas. Carne dividida em 40% linguiça, 30% frango e 30% fraldinha, com farofa, vinagrete e pão. Sem bebida na conta.`],
    },
    { t: 'tabela', head: ['Item', 'Quantidade'], rows: tabela },
    {
      t: 'p',
      text: [
        'Multiplique cada linha pelo preço do seu açougue ou mercado para saber o custo. Para mais itens, veja a ',
        { link: 'lista-de-compras-churrasco', text: 'lista de compras do churrasco' },
        '.',
      ],
    },
    { t: 'cta' },
  ],
};

export default artigo;
