import { BASE_G } from '../../domain/catalog';
import type { Guia } from '../model';
import { PADRAO, conta, kg, mostra, num, qtd } from '../conta';

/** Men at fome média, 4 h, closest to the target kg of meat. The row shows the real total. */
function paraCarne(alvoKg: number) {
  return conta({ homens: Math.round((alvoKg * 1000) / BASE_G.homem) });
}

const ALVOS = [5, 10, 12, 15, 20, 25, 30, 50] as const;
const tabela = ALVOS.map((alvo) => {
  const l = paraCarne(alvo);
  return [kg(l.carneKg), mostra(l, 'carvao')];
});

const grande = paraCarne(50);
const razao = qtd(grande, 'carvao') / grande.carneKg;

const pequeno = conta({ homens: 2, mulheres: 2 });
const seis = conta({ homens: 3, mulheres: 3 });

const longo4 = conta({ homens: 20 });
const longo8 = conta({ homens: 20, horas: 8 });

const artigo: Guia & { slug: 'quanto-de-carvao-para-churrasco' } = {
  slug: 'quanto-de-carvao-para-churrasco',
  tipo: 'guia',
  titulo: 'Quanto de carvão para churrasco: tabela por kg',
  descricao:
    'Quantos kg de carvão para assar 10, 12, 20 ou 25 kg de carne, o mínimo para grupos pequenos e quanto a mais comprar quando o churrasco é longo.',
  busca: 'quanto de carvão para assar 10 kg de carne',
  publicado: '2026-12-04',
  atualizado: '2026-12-04',
  corpo: [
    {
      t: 'p',
      text: [
        `Num churrasco de ${PADRAO.horas} horas, conte `,
        { b: `${num(razao)} kg de carvão para cada kg de carne` },
        '.',
      ],
    },
    { t: 'h2', text: 'Carvão para assar 10, 20 ou 25 kg de carne' },
    { t: 'tabela', head: ['Carne', 'Carvão'], rows: tabela },
    {
      t: 'p',
      text: [`Valores para ${PADRAO.horas} horas de fogo. Compre em sacos e arredonde para cima. O carvão que sobrar fica guardado para o próximo churrasco.`],
    },
    { t: 'h2', text: 'Grupo pequeno também precisa de brasa' },
    {
      t: 'p',
      text: [
        `A conta por kg de carne falha com pouca gente. Para 2 homens e 2 mulheres são ${kg(pequeno.carneKg)} de carne, mas a lista pede ${mostra(pequeno, 'carvao')} de carvão. Com 3 homens e 3 mulheres, ${kg(seis.carneKg)} de carne e ${mostra(seis, 'carvao')} de carvão.`,
      ],
    },
    {
      t: 'p',
      text: ['A churrasqueira precisa de uma camada mínima de brasa para assar, seja meio quilo de carne ou três. Por isso a lista tem um piso de carvão.'],
    },
    { t: 'h2', text: 'Churrasco longo gasta mais carvão' },
    {
      t: 'p',
      text: [
        `Mais horas de fogo pedem mais carne e mais reposição de brasa. Para 20 homens com fome média, ${PADRAO.horas} horas pedem ${mostra(longo4, 'carvao')} de carvão. Com 8 horas, ${mostra(longo8, 'carvao')}.`,
      ],
    },
    {
      t: 'dica',
      text: [
        'Não acenda o saco inteiro de uma vez. Acenda uma parte, asse a primeira rodada e vá colocando carvão novo na lateral da brasa, que pega fogo sem esfriar a grelha.',
      ],
    },
    {
      t: 'p',
      text: [
        'Para o passo a passo do fogo, veja ',
        { link: 'como-acender-carvao', text: 'como acender carvão na churrasqueira' },
        '. Se ainda não sabe o total de carne, comece pela ',
        { link: 'quantos-kg-de-carne-para-churrasco', text: 'tabela de kg de carne por pessoas' },
        '.',
      ],
    },
    {
      t: 'faq',
      items: [
        {
          q: 'Quanto de carvão para assar 20 kg de carne?',
          a: [`Em ${PADRAO.horas} horas de churrasco, ${mostra(paraCarne(20), 'carvao')}.`],
        },
        {
          q: 'Quanto de carvão colocar na churrasqueira de uma vez?',
          a: ['O suficiente para cobrir o fundo da churrasqueira embaixo da área onde a carne vai ficar. O resto fica no saco, para repor ao longo do churrasco.'],
        },
      ],
    },
    { t: 'cta' },
  ],
};

export default artigo;
