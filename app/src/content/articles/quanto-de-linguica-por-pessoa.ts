import type { Guia } from '../model';
import { PADRAO, conta, gPorPessoa, kg, meioAMeio, qtd } from '../conta';

/** Picanha and linguiça, linguiça with `pct`% of the meat. */
const divisao = (pct: number) => ({
  corteIds: ['picanha' as const, 'linguica' as const],
  percentuais: { picanha: 100 - pct, linguica: pct },
});

/** Grams of linguiça per person of one group, from 100 people. */
function gLinguica(grupo: 'homens' | 'mulheres', pct: number): number {
  const l = conta({ ...(grupo === 'homens' ? { homens: 100 } : { mulheres: 100 }), ...divisao(pct) });
  return Math.round((qtd(l, 'linguica') * 1000) / 100);
}

const PCTS = [25, 50] as const;
const PESSOAS = [10, 20, 30, 50] as const;
const tabela = PESSOAS.map((n) => {
  const base = conta(meioAMeio(n));
  return [`${n}`, kg(base.carneKg), ...PCTS.map((pct) => kg(qtd(conta({ ...meioAMeio(n), ...divisao(pct) }), 'linguica')))];
});

const artigo: Guia & { slug: 'quanto-de-linguica-por-pessoa' } = {
  slug: 'quanto-de-linguica-por-pessoa',
  tipo: 'guia',
  titulo: 'Quanto de linguiça por pessoa no churrasco',
  descricao:
    'Quantos gramas de linguiça por pessoa e quantos kg para 10, 20, 30 ou 50 pessoas, contando a linguiça dentro do total de carne.',
  busca: 'quanto de linguiça por pessoa churrasco',
  publicado: '2026-12-04',
  atualizado: '2026-12-04',
  corpo: [
    {
      t: 'p',
      text: [
        'Linguiça é parte da carne, não um extra. Primeiro calcule o total de carne. Depois decida que parte dele é linguiça.',
      ],
    },
    {
      t: 'p',
      text: [
        `Com fome média e ${PADRAO.horas} horas, cada homem come ${gPorPessoa('homens')} g de carne e cada mulher ${gPorPessoa('mulheres')} g. Se a linguiça for um quarto da carne, são `,
        { b: `${gLinguica('homens', 25)} g por homem` },
        ' e ',
        { b: `${gLinguica('mulheres', 25)} g por mulher` },
        '. Se for metade, ',
        { b: `${gLinguica('homens', 50)} g por homem` },
        ' e ',
        { b: `${gLinguica('mulheres', 50)} g por mulher` },
        '.',
      ],
    },
    { t: 'h2', text: 'Linguiça para 10, 20, 30 e 50 pessoas' },
    {
      t: 'p',
      text: [`Metade homens, metade mulheres, fome média, ${PADRAO.horas} horas.`],
    },
    {
      t: 'tabela',
      head: ['Pessoas', 'Carne total', 'Linguiça, 1/4 da carne', 'Linguiça, metade'],
      rows: tabela,
    },
    { t: 'h2', text: 'Quanto da carne deve ser linguiça?' },
    {
      t: 'ul',
      items: [
        ['Um quarto funciona para a maioria dos churrascos. A linguiça sai primeiro e segura a fome enquanto os cortes maiores assam.'],
        ['Metade faz sentido com muita criança ou quando o churrasco precisa sair mais em conta. Veja outras ideias em ', { link: 'churrasco-barato', text: 'churrasco barato' }, '.'],
        ['Com linguiça como única carne, conte o total de carne inteiro em linguiça.'],
      ],
    },
    {
      t: 'dica',
      text: [
        'Linguiça toscana assa em fogo médio, sem furar a tripa, para não perder a gordura. Com a pele dourada e o centro firme ao apertar, está pronta.',
      ],
    },
    {
      t: 'p',
      text: [
        'Para o resto da carne, veja ',
        { link: 'quanto-de-carne-por-pessoa', text: 'quanto de carne por pessoa' },
        ' e os ',
        { link: 'melhores-cortes-para-churrasco', text: 'melhores cortes para churrasco' },
        '.',
      ],
    },
    {
      t: 'faq',
      items: [
        {
          q: 'Quanto de linguiça para 20 pessoas?',
          a: [`Para 10 homens e 10 mulheres com fome média, ${kg(qtd(conta({ ...meioAMeio(20), ...divisao(25) }), 'linguica'))} se a linguiça for um quarto da carne, ou ${kg(qtd(conta({ ...meioAMeio(20), ...divisao(50) }), 'linguica'))} se for metade.`],
        },
        {
          q: 'Quanto de carne e linguiça por pessoa?',
          a: [`O total é o da carne, ${gPorPessoa('homens')} g por homem e ${gPorPessoa('mulheres')} g por mulher, com fome média e ${PADRAO.horas} horas. A linguiça sai desse total.`],
        },
      ],
    },
    { t: 'cta' },
  ],
};

export default artigo;
