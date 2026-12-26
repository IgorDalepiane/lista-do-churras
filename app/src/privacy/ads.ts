import { REMOVE_ADS_FOR_SALE } from '../monetization/sale';

export const ADS = {
  banner_rodape: 'Um anúncio fixo no rodapé de todas as telas, acima das abas.',
  tela_cheia_lista: 'De vez em quando, um anúncio de tela cheia antes de abrir a lista.',
} as const;

export type AdFormat = keyof typeof ADS;

export const ADS_FIXED: readonly string[] = [
  'Nenhum anúncio cobre os kg.',
  ...(REMOVE_ADS_FOR_SALE ? ['Abaixo da lista tem um convite para remover os anúncios.'] : []),
];
