// The keys device.ts accepts are the keys of these sentences, so persisting anything without a
// disclosure in the privacy policy fails tsc. Each feature adds its key when it starts writing it.
export const STORAGE = {
  wizard_progress: 'As respostas da calculadora (gente, fome, horas, cortes, bebida), para a conta voltar se o app fechar.',
  ads_removed: 'Um recado de que a compra sem anúncio foi feita.',
  nav_state: 'A última tela aberta, para o app voltar nela.',
  review_prompt: 'Quantas vezes e quando o app pediu sua avaliação na loja, para não pedir de novo cedo demais.',
  saved_churrascos: 'Os churrascos que você salva: nome, respostas, quantidades e os itens marcados como comprados.',
} as const;

export type StorageKey = keyof typeof STORAGE;
