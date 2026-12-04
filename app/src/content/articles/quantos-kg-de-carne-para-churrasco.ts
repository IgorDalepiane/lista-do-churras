import { HUNGER_MUL } from '../../domain/catalog';
import type { Guia } from '../model';
import { PADRAO, conta, fome, gPorPessoa, kg, meioAMeio } from '../conta';

const PESSOAS = [6, 10, 15, 20, 30, 40, 50, 100] as const;

const tabela = PESSOAS.map((n) => [
  `${n}`,
  kg(conta({ homens: n }).carneKg),
  kg(conta({ mulheres: n }).carneKg),
  kg(conta(meioAMeio(n)).carneKg),
]);

const muitaPct = Math.round((HUNGER_MUL.muito - 1) * 100);
const poucaPct = Math.round((1 - HUNGER_MUL.pouco) * 100);

const vinte = { homens: 8, mulheres: 8, criancas: 4 };
const vinte4h = conta(vinte);
const vinte6h = conta({ ...vinte, horas: 6 });
const vinteMuita = conta({ ...vinte, fomeHomem: 'muito' });

const trinta = conta(meioAMeio(30));
const trintaMuita = conta({ ...meioAMeio(30), ...fome('muito') });

const artigo: Guia & { slug: 'quantos-kg-de-carne-para-churrasco' } = {
  slug: 'quantos-kg-de-carne-para-churrasco',
  tipo: 'guia',
  titulo: 'Quantos kg de carne para churrasco: tabela',
  descricao:
    'Tabela de quilos de carne para 6, 10, 15, 20, 30, 50 e 100 pessoas, com homens, mulheres e crianças, fome e duração do churrasco.',
  buscaAlvo: 'quantos kg de carne para 20 pessoas',
  publicado: '2026-12-04',
  atualizado: '2026-12-04',
  corpo: [
    {
      t: 'p',
      text: [
        `A tabela vale para fome média e ${PADRAO.horas} horas de churrasco. Os valores são o total de carne crua, somando todos os cortes, linguiça incluída.`,
      ],
    },
    { t: 'tabela', head: ['Pessoas', 'Só homens', 'Só mulheres', 'Metade de cada'], rows: tabela },
    {
      t: 'p',
      text: [
        'Na coluna "Metade de cada", um número ímpar de pessoas conta o convidado a mais como homem. Criança entra à parte, com ',
        { b: `${gPorPessoa('criancas')} g` },
        ' cada.',
      ],
    },
    { t: 'h2', text: 'Como ajustar a tabela para a sua turma' },
    {
      t: 'ul',
      items: [
        [`Muita fome: some ${muitaPct}% ao grupo que come mais. Para 30 pessoas meio a meio, todas com muita fome, ${kg(trinta.carneKg)} vira ${kg(trintaMuita.carneKg)}.`],
        [`Pouca fome: tire ${poucaPct}%. Serve para almoço rápido ou turma que beliscou antes.`],
        [`Churrasco longo: a partir de ${PADRAO.horas} horas, cada hora a mais aumenta a carne. Com 6 horas, cada homem passa de ${gPorPessoa('homens')} g para ${gPorPessoa('homens', { horas: 6 })} g.`],
        ['Crianças: some à parte. Adolescente que come como adulto conta como adulto.'],
      ],
    },
    { t: 'h2', text: 'Exemplo: churrasco para 20 pessoas' },
    {
      t: 'p',
      text: [
        `Para 8 homens, 8 mulheres e 4 crianças, com fome média e ${PADRAO.horas} horas, são `,
        { b: kg(vinte4h.carneKg) },
        ` de carne. Se o churrasco vai durar 6 horas, ${kg(vinte6h.carneKg)}. Se os homens chegam com muita fome, ${kg(vinteMuita.carneKg)}.`,
      ],
    },
    {
      t: 'p',
      text: [
        'A explicação dos gramas por pessoa está em ',
        { link: 'quanto-de-carne-por-pessoa', text: 'quanto de carne por pessoa' },
        '. Com o total de carne em mãos, calcule o ',
        { link: 'quanto-de-carvao-para-churrasco', text: 'carvão para assar essa carne' },
        ' e monte a ',
        { link: 'lista-de-compras-churrasco', text: 'lista de compras completa' },
        '.',
      ],
    },
    {
      t: 'faq',
      items: [
        {
          q: 'Quantos kg de carne para 10 pessoas?',
          a: [`Com fome média e ${PADRAO.horas} horas, são ${kg(conta({ homens: 10 }).carneKg)} para 10 homens, ${kg(conta({ mulheres: 10 }).carneKg)} para 10 mulheres e ${kg(conta(meioAMeio(10)).carneKg)} para 5 homens e 5 mulheres.`],
        },
        {
          q: 'Quantos kg de carne para 50 pessoas?',
          a: [`Para 25 homens e 25 mulheres com fome média, ${kg(conta(meioAMeio(50)).carneKg)}. Com crianças no grupo, o total cai.`],
        },
        {
          q: 'Quantos kg de carne para 100 pessoas?',
          a: [`Para 50 homens e 50 mulheres com fome média e ${PADRAO.horas} horas, ${kg(conta(meioAMeio(100)).carneKg)}. Nesse tamanho, divida a carne entre cortes de preparo diferente para a grelha não virar gargalo.`],
        },
      ],
    },
    { t: 'cta' },
  ],
};

export default artigo;
