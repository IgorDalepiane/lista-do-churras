// Each ad module exports `FORMAT: AdFormat`; privacy.test.ts pairs those exports with these sentences.
export const ADS = {
  banner_rodape: 'Um anúncio fixo no rodapé de todas as telas, acima das abas.',
  tela_cheia_lista: 'De vez em quando, um anúncio de tela cheia antes de abrir a lista.',
} as const;

export type AdFormat = keyof typeof ADS;

export const ADS_FIXED = ['Nenhum anúncio cobre os kg.', 'Abaixo da lista tem um convite para remover os anúncios.'] as const;
