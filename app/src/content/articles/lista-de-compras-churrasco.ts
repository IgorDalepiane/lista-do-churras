import { SIDE_IDS } from '../../domain/catalog';
import { formatQty } from '../../domain/format';
import type { ChurrascoInput } from '../../domain/types';
import type { Guia } from '../model';
import { PADRAO, conta, qtd } from '../conta';

const turma = (vezes: number): Partial<ChurrascoInput> => ({
  homens: 4 * vezes,
  mulheres: 4 * vezes,
  criancas: 2 * vezes,
  corteIds: ['picanha', 'fraldinha', 'linguica'],
  percentuais: { picanha: 40, fraldinha: 30, linguica: 30 },
  acompanhamentoIds: [...SIDE_IDS],
  bebidaAlcoolica: true,
  quantosBebem: 6 * vezes,
  incluirRefrigerante: true,
  incluirAgua: true,
});

const dez = conta(turma(1));
const vinte = conta(turma(2));

const tabela = dez.itens.map((item) => [
  item.nome,
  formatQty(item.quantidade, item.unidade),
  formatQty(qtd(vinte, item.id), item.unidade),
]);

const artigo: Guia & { slug: 'lista-de-compras-churrasco' } = {
  slug: 'lista-de-compras-churrasco',
  tipo: 'guia',
  titulo: 'Lista de compras do churrasco para 10 e 20 pessoas',
  descricao:
    'Checklist do churrasco com carne, carvão, sal grosso, bebida, gelo, mesa e utensílios, com as quantidades prontas para 10 e 20 pessoas.',
  buscaAlvo: 'lista de compras churrasco 10 pessoas',
  publicado: '2026-12-04',
  atualizado: '2026-12-04',
  corpo: [
    {
      t: 'p',
      text: [
        `A lista abaixo é para um churrasco de ${PADRAO.horas} horas com fome média. A turma de 10 tem 4 homens, 4 mulheres e 2 crianças, e 6 adultos bebem cerveja. A de 20 é o dobro. A carne é 40% picanha, 30% fraldinha e 30% linguiça.`,
      ],
    },
    { t: 'tabela', head: ['Item', '10 pessoas', '20 pessoas'], rows: tabela },
    {
      t: 'p',
      text: [
        'Carvão e sal grosso não crescem na mesma proporção que a carne. O carvão tem um mínimo para formar brasa, e o sal grosso é vendido em pacotes de meio quilo. Veja ',
        { link: 'quanto-de-carvao-para-churrasco', text: 'quanto de carvão comprar' },
        ' e ',
        { link: 'como-salgar-carne-com-sal-grosso', text: 'quanto sal grosso usar' },
        '.',
      ],
    },
    { t: 'h2', text: 'O que mais levar' },
    {
      t: 'p',
      text: ['Itens que não dependem do número de pessoas e costumam ser esquecidos:'],
    },
    {
      t: 'ul',
      items: [
        ['Acendedor, álcool em gel ou fósforo'],
        ['Espetos, pegador e garfo trinchante'],
        ['Faca afiada e tábua de corte'],
        ['Papel-alumínio, para costela, cupim e pão de alho'],
        ['Guardanapos e sacos de lixo'],
        ['Abridor de garrafa'],
        ['Caixa térmica'],
        ['Limão, alho, cebola e tomate, para o vinagrete e o tempero'],
        ['Farinha de mandioca e bacon, se for fazer a farofa em casa'],
      ],
    },
    { t: 'h2', text: 'Receitas da mesa' },
    {
      t: 'ul',
      items: [
        [{ link: 'pao-de-alho-caseiro', text: 'Pão de alho caseiro' }],
        [{ link: 'vinagrete-de-churrasco', text: 'Vinagrete de churrasco' }],
        [{ link: 'farofa-de-churrasco', text: 'Farofa de churrasco' }],
      ],
    },
    {
      t: 'dica',
      text: [
        'Mudou o número de convidados? Calcule de novo. A lista nova substitui a anterior, sem somar com ela, então você não compra em dobro.',
      ],
    },
    { t: 'cta' },
  ],
};

export default artigo;
