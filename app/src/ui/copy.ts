import type { StepId } from '../domain/wizard';
import { ADS, ADS_FIXED } from '../privacy/ads';
import { STORAGE } from '../privacy/storage';
import type { Vision } from './palette';

export const STEP_NAME: Record<StepId, string> = {
  cortes: 'Grelha',
  acompanhamentos: 'Mesa',
  gente: 'Gente',
  fome: 'Fome',
  horas: 'Fogo',
  bebida: 'Cerveja',
  bebem: 'Quem bebe',
  partilha: 'Divisão',
  lista: 'Lista',
};

export const titles: Record<StepId, string> = {
  cortes: 'Escolha os cortes',
  acompanhamentos: 'Escolha os acompanhamentos',
  gente: 'Informe quantas pessoas vêm',
  fome: 'Defina a fome dos convidados',
  horas: 'Defina a duração do churrasco',
  bebida: 'Informe se vai ter cerveja',
  bebem: 'Informe quantos bebem cerveja',
  partilha: 'Divida a carne entre os cortes',
  lista: 'Confira sua lista de compras',
};

export const cta = {
  continue: 'Continuar',
  skipMesa: 'Pular a mesa',
  seeLista: 'Ver a lista',
  copy: 'Copiar lista',
  copied: 'Copiado',
  save: 'Salvar churrasco',
  openSaved: 'Abrir em Meus churrascos',
  share: 'Compartilhar',
  startOver: 'Começar de novo',
};

export const tabsCopy = {
  calculadora: 'Calculadora',
  churrascos: 'Churrascos',
  conteudo: 'Conteúdo',
} as const;

export const savedCopy = {
  listTitle: 'Meus churrascos',
  emptyTitle: 'Nenhum churrasco salvo',
  emptyBody: 'Faça a conta na Calculadora e toque em Salvar churrasco. A lista fica aqui para marcar no mercado.',
  emptyCta: 'Fazer a conta',
  carne: (kg: string) => `${kg} de carne`,
  progress: (done: number, total: number) => `${done} de ${total} comprados`,
  edited: 'editado',
  editQty: 'Editar quantidades',
  uncheckAll: 'Desmarcar tudo',
  rename: 'Renomear',
  remove: 'Excluir',
  removeTitle: 'Excluir este churrasco?',
  removeBody: 'A lista e os itens marcados somem deste aparelho.',
  cancel: 'Cancelar',
  editTitle: 'Editar quantidades',
  backTo: (qty: string) => `Voltar para ${qty}`,
  recalc: 'Refazer a conta',
  recalcTitle: 'Refazer a conta?',
  recalcBody: 'As quantidades editadas e os itens marcados voltam ao cálculo.',
  recalcConfirm: 'Refazer',
  nameTitleSave: 'Nome do churrasco',
  nameTitleRename: 'Renomear churrasco',
  nameConfirm: 'Salvar',
};

export const contentCopy = {
  title: 'Conteúdo',
  minutes: (n: number) => `${n} min de leitura`,
  tip: 'Dica:',
  faq: 'Perguntas frequentes',
  cta: 'Calcular meu churrasco',
  ingredients: 'Ingredientes',
  steps: 'Modo de preparo',
  recipeMeta: (rende: string, preparo: number, cozimento: number) =>
    `Rende ${rende} · Preparo ${preparo} min · Cozimento ${cozimento} min`,
};

export const settingsCopy = {
  title: 'Ajustes',
  colors: 'Cores',
  reloadNote: 'O app reinicia para aplicar as cores.',
  visions: {
    padrao: { label: 'Padrão', hint: 'As cores originais do app.' },
    vermelhoVerde: { label: 'Vermelho e verde', hint: 'Para protanopia e deuteranopia.' },
    azulAmarelo: { label: 'Azul e amarelo', hint: 'Para tritanopia.' },
  } satisfies Record<Vision, { label: string; hint: string }>,
  rate: 'Avaliar o app',
  privacy: 'Política de privacidade',
};

export const restartCopy = {
  title: 'Começar de novo?',
  body: 'As respostas deste churrasco serão apagadas.',
  cancel: 'Cancelar',
  confirm: 'Começar de novo',
};

export const people = {
  homens: 'Homens',
  mulheres: 'Mulheres',
  criancas: 'Crianças',
  live: (n: number) => `${n} ${n === 1 ? 'pessoa' : 'pessoas'}`,
};

export const hours = {
  adjust: 'Ou ajuste o número',
  about: 'Cerca de',
  ofMeat: 'de carne',
};

export const beer = {
  yes: 'Sim, tem quem bebe',
  no: 'Não, só o churrasco',
  extra: 'Também na lista',
  soda: 'Refrigerante',
  juice: 'Suco',
  water: 'Água',
};

export const split = {
  reset: 'Dividir por igual',
  total: (kg: string) => `${kg} no total`,
  less: (nome: string) => `Menos ${nome.toLowerCase()}`,
  more: (nome: string) => `Mais ${nome.toLowerCase()}`,
};

export const listaCopy = {
  heroKicker: 'Seu churrasco precisa de',
  ofMeat: 'de carne no total',
  meta: (n: number, h: number) =>
    `${n} ${n === 1 ? 'pessoa' : 'pessoas'} · ${h} h de fogo`,
  buy: 'Comprar',
};

export const adsCopy = {
  kicker: 'Pague uma vez',
  title: 'Churrasco sem anúncio',
  priceNote: 'uma vez só, sem mensalidade',
  body: 'Os anúncios somem de vez. Vale em todo aparelho com a mesma conta da loja.',
  buy: 'Remover anúncios',
  restore: 'Restaurar compra',
  defaultPrice: 'R$ 9,90',
};

const bullets = (lines: readonly string[]) => lines.map((l) => `• ${l}`).join('\n');

export const privacy = {
  title: 'Privacidade',
  intro:
    'Lista do Churras calcula a compra do churrasco no seu aparelho. Não tem conta e não tem nuvem de lista.',
  sections: [
    {
      heading: 'O que fica no aparelho',
      body: `O app guarda só isto no aparelho, e nada disso é enviado para a gente:\n${bullets(Object.values(STORAGE))}\nO app funciona sem internet depois de instalado, salvo anúncios, compra na loja e uma checagem de atualização do código quando o aparelho está online.`,
    },
    {
      heading: 'Atualizações do app',
      body: 'Se o aparelho estiver online, o app pode perguntar à Expo se existe uma correção de código para baixar, sem passar pela loja. Esse pedido não leva a lista. Sem internet o cálculo usa o que já está no aparelho.',
    },
    {
      heading: 'Anúncios',
      body: `Na versão grátis, o Google AdMob pode mostrar:\n${bullets(Object.values(ADS))}\n${ADS_FIXED.join(' ')} O Google pode tratar dados do anúncio conforme a política dele. O formulário de consentimento ou o pedido do sistema aparece quando a lei ou o sistema pede.`,
    },
    {
      heading: 'Avaliação na loja',
      body: 'Depois que o app ajudou, por exemplo ao salvar ou compartilhar uma lista, ele pode pedir uma avaliação pela própria Google Play, no máximo três vezes e com meses de intervalo. A Google mostra o pedido e guarda a nota; o app não vê o que você escreveu.',
    },
    {
      heading: 'Compra na loja',
      body: 'Lista do Churras sem anúncio é uma compra única na Google Play ou na App Store, ligada à conta dessa loja. Não passa de uma loja para a outra. A loja confirma o pagamento. Neste aparelho o app só guarda um recado local para não mostrar anúncio de novo. Se trocar de celular, a compra volta sozinha quando o app abre com a mesma conta da loja. No iPhone também dá para tocar em Restaurar compra. O app não cria conta.',
    },
    {
      heading: 'O que a gente não faz',
      body: 'Não criamos conta. Não enviamos suas respostas. Não tem Pix neste app. Não vendemos lista de convidados.',
    },
  ],
};
