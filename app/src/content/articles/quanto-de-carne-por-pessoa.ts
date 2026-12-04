import { HUNGER_MUL } from '../../domain/catalog';
import type { Guia } from '../model';
import { PADRAO, conta, fome, gPorPessoa, kg } from '../conta';

const homem = gPorPessoa('homens');
const mulher = gPorPessoa('mulheres');
const crianca = gPorPessoa('criancas');

const GRUPOS = [
  ['Homem', 'homens'],
  ['Mulher', 'mulheres'],
  ['Criança', 'criancas'],
] as const;

const porFome = GRUPOS.map(([nome, grupo]) => [
  nome,
  `${gPorPessoa(grupo, fome('pouco'))} g`,
  `${gPorPessoa(grupo, fome('medio'))} g`,
  `${gPorPessoa(grupo, fome('muito'))} g`,
]);

const HORAS = [3, 4, 6, 8, 12] as const;
const porDuracao = HORAS.map((horas) => [
  `${horas} horas`,
  `${gPorPessoa('homens', { horas })} g`,
  `${gPorPessoa('mulheres', { horas })} g`,
  `${gPorPessoa('criancas', { horas })} g`,
]);

const exemplo = conta({ homens: 6, mulheres: 5, criancas: 3 });
const exemploMuita = conta({ homens: 6, mulheres: 5, criancas: 3, fomeHomem: 'muito' });
const almoco = gPorPessoa('homens', { horas: 3 });
/** "2" when 1 kg feeds a whole number of people, "cerca de 3" otherwise. */
const pessoas = (n: number): string => (Number.isInteger(n) ? `${n}` : `cerca de ${Math.round(n)}`);
const muitaPct = Math.round((HUNGER_MUL.muito - 1) * 100);

const artigo: Guia & { slug: 'quanto-de-carne-por-pessoa' } = {
  slug: 'quanto-de-carne-por-pessoa',
  tipo: 'guia',
  titulo: 'Quanto de carne por pessoa no churrasco',
  descricao: `Quantos gramas de carne por homem, mulher e criança, e quantas pessoas 1 kg serve. Tabelas por fome e por duração do churrasco.`,
  busca: 'quanto de carne por pessoa num churrasco',
  publicado: '2026-12-04',
  atualizado: '2026-12-04',
  corpo: [
    {
      t: 'p',
      text: [
        `Num churrasco de ${PADRAO.horas} horas com fome média, conte `,
        { b: `${homem} g por homem` },
        ', ',
        { b: `${mulher} g por mulher` },
        ' e ',
        { b: `${crianca} g por criança` },
        '. É peso de carne crua, do jeito que sai do açougue.',
      ],
    },
    {
      t: 'p',
      text: [
        'Uma regra fixa de 400 g por pessoa erra para os dois lados. Falta carne quando a turma come bem ou o churrasco vai até a noite. Sobra quando metade dos convidados é criança. Por isso a conta muda com quem vem, com a fome e com as horas de fogo.',
      ],
    },
    { t: 'h2', text: '1 kg de carne serve quantas pessoas?' },
    {
      t: 'p',
      text: [
        `Com fome média e ${PADRAO.horas} horas de churrasco, 1 kg serve ${pessoas(1000 / homem)} homens, ${pessoas(1000 / mulher)} mulheres ou ${pessoas(1000 / crianca)} crianças. Com muita fome, cada pessoa come ${muitaPct}% a mais, e o homem passa a comer ${gPorPessoa('homens', fome('muito'))} g.`,
      ],
    },
    { t: 'h2', text: 'Gramas por pessoa conforme a fome' },
    {
      t: 'p',
      text: [`Valores para ${PADRAO.horas} horas de churrasco. A fome é escolhida por grupo, então homens com muita fome e crianças com pouca cabem na mesma conta.`],
    },
    { t: 'tabela', head: ['Pessoa', 'Pouca fome', 'Fome média', 'Muita fome'], rows: porFome },
    { t: 'h2', text: 'Gramas por pessoa conforme a duração' },
    {
      t: 'p',
      text: ['Churrasco longo tem mais rodadas de carne. Com fome média, a conta fica assim:'],
    },
    { t: 'tabela', head: ['Duração', 'Homem', 'Mulher', 'Criança'], rows: porDuracao },
    { t: 'h2', text: 'Exemplo com a turma toda' },
    {
      t: 'p',
      text: [
        `Para 6 homens, 5 mulheres e 3 crianças, com fome média e ${PADRAO.horas} horas, são `,
        { b: kg(exemplo.carneKg) },
        ` de carne. Se os homens estão com muita fome, sobe para ${kg(exemploMuita.carneKg)}.`,
      ],
    },
    {
      t: 'p',
      text: [
        'Para a mesma conta com 10, 20, 30 ou 100 pessoas, veja a ',
        { link: 'quantos-kg-de-carne-para-churrasco', text: 'tabela de kg de carne por número de pessoas' },
        '. Para dividir o total entre picanha, fraldinha e linguiça, veja ',
        { link: 'quanto-de-linguica-por-pessoa', text: 'quanto de linguiça por pessoa' },
        ' e os ',
        { link: 'melhores-cortes-para-churrasco', text: 'melhores cortes para churrasco' },
        '.',
      ],
    },
    {
      t: 'dica',
      text: [
        'Costela e outros cortes com osso pesam mais do que rendem. Se um deles for o principal, dê a ele uma fatia maior do total em vez de comprar o mesmo peso de um corte limpo.',
      ],
    },
    {
      t: 'faq',
      items: [
        {
          q: 'Quanto de carne por pessoa no almoço?',
          a: [`Um almoço de churrasco costuma durar menos de 4 horas. Para 3 horas com fome média, conte ${almoco} g por homem e ${gPorPessoa('mulheres', { horas: 3 })} g por mulher.`],
        },
        {
          q: 'Linguiça entra na conta da carne?',
          a: ['Sim. Linguiça, frango e coração são parte do total de carne, não um extra. Escolha a porcentagem de cada corte e o total não muda.'],
        },
        {
          q: 'Criança come quanto de carne?',
          a: [`Com fome média e ${PADRAO.horas} horas, ${crianca} g por criança. Se a criança come como adulto, conte como adulto.`],
        },
      ],
    },
    { t: 'cta' },
  ],
};

export default artigo;
