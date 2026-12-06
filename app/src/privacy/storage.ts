export const STORAGE = {
  wizard_progress: 'As respostas da calculadora (gente, fome, horas, cortes, bebida), para a conta voltar se o app fechar.',
  ads_removed: 'Um recado de que a compra sem anúncio foi feita.',
  nav_state: 'A última tela aberta, para o app voltar nela.',
  review_prompt: 'Quantas vezes e quando o app pediu sua avaliação na loja, para não pedir de novo cedo demais.',
  color_vision: 'A paleta de cores que você escolheu nos ajustes.',
  saved_churrascos: 'Os churrascos que você salva: nome, respostas, quantidades e os itens marcados como comprados.',
} as const;

export type StorageKey = keyof typeof STORAGE;
