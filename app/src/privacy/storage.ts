/** What the policy calls each thing the app saves. The policy lists them in this order. */
export const STORAGE = {
  wizard_progress: 'suas respostas',
  saved_churrascos: 'seus churrascos',
  nav_state: 'a última tela aberta',
  ads_removed: 'a compra sem anúncios',
  review_prompt: 'quando pediu sua avaliação',
} as const;

export type StorageKey = keyof typeof STORAGE;
