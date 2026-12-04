// Each ad module exports `FORMAT: AdFormat`; privacy.test.ts pairs those exports with these sentences.
export const ADS = {
  banner: 'Um anúncio na tela da lista.',
  tela_cheia_lista: 'De vez em quando, um anúncio de tela cheia antes de abrir a lista.',
} as const;

export type AdFormat = keyof typeof ADS;

export const ADS_FIXED = ['Nenhum anúncio cobre os kg.', 'Abaixo da lista tem um convite para remover os anúncios.'] as const;
