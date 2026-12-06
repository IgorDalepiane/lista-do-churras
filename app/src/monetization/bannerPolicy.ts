export type BannerPhase = 'consent' | 'blocked' | 'loading' | 'shown' | 'failed';

export type BannerState = {
  readonly attempt: number;
  readonly phase: BannerPhase;
};

export const INITIAL_BANNER: BannerState = { attempt: 0, phase: 'consent' };

export type BannerEvent =
  | { readonly type: 'consent'; readonly attempt: number; readonly ok: boolean }
  | { readonly type: 'loaded'; readonly attempt: number }
  | { readonly type: 'failed'; readonly attempt: number }
  | { readonly type: 'retry' };

export function reduceBanner(state: BannerState, event: BannerEvent): BannerState {
  if (event.type === 'retry') {
    return state.phase === 'blocked' || state.phase === 'failed'
      ? { attempt: state.attempt + 1, phase: 'consent' }
      : state;
  }
  if (event.attempt !== state.attempt) return state;
  switch (event.type) {
    case 'consent':
      return state.phase === 'consent' ? { ...state, phase: event.ok ? 'loading' : 'blocked' } : state;
    case 'loaded':
      return state.phase === 'loading' ? { ...state, phase: 'shown' } : state;
    case 'failed':
      return state.phase === 'loading' ? { ...state, phase: 'failed' } : state;
  }
}
