// One generated guide per headcount, answering "churrasco para N pessoas quantos quilos de carne"
// and "lista de compras churrasco N pessoas" with calcularLista's own numbers.
import { calcularLista } from '../domain/calculate';
import { BASE_G, HUNGER_LABEL, ITEMS, type ItemId } from '../domain/catalog';
import { formatQty } from '../domain/format';
import type { ChurrascoInput, Hunger, ListaOk } from '../domain/types';
import type { Block, Guia, Inline } from './model';
import { PESSOAS, PESSOAS_SLUGS, type PessoasSlug } from './slugs';

/** The stated assumptions every headcount page prints. */
export function premissas(n: number, over: Partial<ChurrascoInput> = {}): ChurrascoInput {
  return {
    homens: Math.ceil(n / 2),
    mulheres: Math.floor(n / 2),
    criancas: 0,
    fomeHomem: 'medio',
    fomeMulher: 'medio',
    fomeCrianca: 'medio',
    horas: 4,
    corteIds: ['picanha', 'linguica', 'frango'],
    percentuais: { picanha: 40, linguica: 30, frango: 30 },
    acompanhamentoIds: ['farofa', 'vinagrete', 'pao_de_alho', 'gelo', 'copo', 'prato'],
    bebidaAlcoolica: true,
    quantosBebem: Math.floor(n / 2),
    incluirRefrigerante: true,
    incluirSuco: false,
    incluirAgua: false,
    ...over,
  };
}

function conta(input: ChurrascoInput): ListaOk {
  const lista = calcularLista(input);
  if (!lista.ok) throw new Error(`churrasco-para-N-pessoas: ${lista.motivo}`);
  return lista;
}

function mostra(lista: ListaOk, id: ItemId): string {
  const item = lista.itens.find((i) => i.id === id);
  if (!item) throw new Error(`churrasco-para-N-pessoas: sem a linha ${id}`);
  return formatQty(item.quantidade, item.unidade);
}

const kg = (n: number) => formatQty(n, 'kg');
const FOMES: readonly Hunger[] = ['pouco', 'medio', 'muito'];
const HORAS = [3, 4, 6, 8] as const;

function vizinhos(slug: PessoasSlug): Inline[] {
  const outros = PESSOAS_SLUGS.filter((x) => x !== slug);
  return outros.flatMap((x, i): Inline[] => [
    i === 0 ? '' : i === outros.length - 1 ? ' e ' : ', ',
    { link: x, text: `${PESSOAS[x]} pessoas` },
  ]);
}

export function paginaPessoas<S extends PessoasSlug>(slug: S): Guia & { readonly slug: S } {
  const n = PESSOAS[slug];
  const base = premissas(n);
  const lista = conta(base);
  const { homens, mulheres, quantosBebem } = base;
  const corpo: Block[] = [
    {
      t: 'p',
      text: [
        `Para ${n} pessoas, com fome média e ${base.horas} horas de churrasco, compre `,
        { b: `${kg(lista.carneKg)} de carne` },
        `. Abaixo está a lista de compras inteira, com carvão, sal grosso, acompanhamentos e bebida.`,
      ],
    },
    { t: 'h2', text: `Lista de compras para ${n} pessoas` },
    { t: 'tabela', head: ['Item', 'Quantidade'], rows: lista.itens.map((i) => [ITEMS[i.id].nome, formatQty(i.quantidade, i.unidade)]) },
    {
      t: 'p',
      text: [
        `A conta considera ${homens} homens e ${mulheres} mulheres, todos adultos, com fome média e ${base.horas} horas de fogo. `,
        'A carne fica dividida em 40% de picanha, 30% de linguiça e 30% de frango. ',
        `${quantosBebem} pessoas bebem cerveja, e as outras ${n - quantosBebem} tomam refrigerante.`,
      ],
    },
    { t: 'h2', text: `Quantos quilos de carne para ${n} pessoas` },
    { t: 'p', text: ['A fome da turma muda mais a conta do que qualquer outra coisa. Com 4 horas de churrasco:'] },
    {
      t: 'tabela',
      head: ['Fome', 'Carne'],
      rows: FOMES.map((f) => [HUNGER_LABEL[f], kg(conta(premissas(n, { fomeHomem: f, fomeMulher: f })).carneKg)]),
    },
    { t: 'p', text: ['Churrasco que vai até a noite tem mais rodadas. Com fome média:'] },
    {
      t: 'tabela',
      head: ['Duração', 'Carne', 'Carvão'],
      rows: HORAS.map((horas) => {
        const l = conta(premissas(n, { horas }));
        return [`${horas} horas`, kg(l.carneKg), mostra(l, 'carvao')];
      }),
    },
    {
      t: 'dica',
      text: [
        `Tem criança na turma? Com fome média, criança come cerca de ${BASE_G.crianca} g de carne em 4 horas, e homem ${BASE_G.homem} g. `,
        'Na calculadora do app você informa homens, mulheres e crianças, a fome de cada grupo e os cortes, e a lista sai na hora.',
      ],
    },
    {
      t: 'faq',
      items: [
        {
          q: `Quantos kg de carne para ${n} pessoas?`,
          a: [`${kg(lista.carneKg)} para ${n} adultos com fome média em 4 horas. Com muita fome, ${kg(conta(premissas(n, { fomeHomem: 'muito', fomeMulher: 'muito' })).carneKg)}.`],
        },
        { q: `Quanto de carvão para ${n} pessoas?`, a: [`${mostra(lista, 'carvao')} de carvão para 4 horas de churrasco.`] },
        {
          q: `Quanta cerveja para ${n} pessoas?`,
          a: [`${mostra(lista, 'cerveja')} de cerveja se ${quantosBebem} pessoas bebem durante 4 horas.`],
        },
      ],
    },
    {
      t: 'p',
      text: [
        'Para entender a conta, veja ',
        { link: 'quanto-de-carne-por-pessoa', text: 'quanto de carne por pessoa' },
        ' e a ',
        { link: 'lista-de-compras-churrasco', text: 'lista de compras do churrasco' },
        '. Veja também a conta para ',
        ...vizinhos(slug),
        '.',
      ],
    },
    { t: 'cta' },
  ];
  return {
    slug,
    tipo: 'guia',
    titulo: `Churrasco para ${n} pessoas: quantos kg de carne comprar`,
    descricao: `Lista de compras de churrasco para ${n} pessoas: carne por corte, carvão, sal grosso, acompanhamentos e bebida, com a conta por fome e duração.`,
    busca: `churrasco para ${n} pessoas quantos quilos de carne`,
    publicado: '2026-12-04',
    atualizado: '2026-12-04',
    corpo,
  };
}
