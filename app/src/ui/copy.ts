import type { StepId } from '../domain/wizard';
import { STORAGE } from '../privacy/storage';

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
};

export const adsCopy = {
  title: 'Churrasco sem anúncio',
  priceNote: 'uma vez só, sem mensalidade',
  body: 'Os anúncios somem de vez. Vale em todo aparelho com a mesma conta da loja.',
  buy: 'Remover anúncios',
  restore: 'Restaurar compra',
  defaultPrice: 'R$ 9,90',
};

const listed = (items: readonly string[]) => `${items.slice(0, -1).join(', ')} e ${items[items.length - 1]}`;

/** The same text as `privacy.pt` in the website's `src/apps/lista-do-churras.json`. Change both. */
export const privacy = {
  title: 'Privacidade',
  sections: [
    {
      heading: 'No seu celular',
      body: `O app salva ${listed(Object.values(STORAGE))}. O Android pode incluir esses dados no backup da sua conta Google. Ao desinstalar o app, você apaga esses dados do celular.`,
    },
    {
      heading: 'Anúncios',
      body: 'Os anúncios são do Google AdMob. O Google recebe o ID de publicidade do Android e outros identificadores do aparelho, seu endereço de internet, que indica sua região, seus toques no app e nos anúncios e dados de desempenho, como erros. Ele usa esses dados para mostrar anúncios, medir resultados e evitar fraudes, conforme a própria política de privacidade. Você pode apagar o ID de publicidade nas configurações de privacidade do Android.',
    },
    {
      heading: 'Atualizações',
      body: 'Quando você abre o app, ele procura atualizações na Expo, o serviço que faz a entrega. A Expo recebe um número aleatório desta instalação, a versão do app, seu endereço de internet e um relatório de erro se uma atualização falhar. Usamos esses dados para entregar as atualizações e corrigir as que falham. A conexão é criptografada, e a Expo guarda os dados conforme a própria política de privacidade.',
    },
    {
      heading: 'Compras',
      body: 'O Google Play recebe o pagamento conforme a própria política de privacidade e informa ao app que a compra foi feita.',
    },
    {
      heading: 'Contato',
      body: 'Para dúvidas sobre privacidade, escreva para contact@fellsoftware.com.',
    },
  ],
};
