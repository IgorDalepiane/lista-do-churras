import { useEffect, useReducer } from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import { BannerAd, BannerAdSize, TestIds } from 'react-native-google-mobile-ads';
import type { AdFormat } from '../privacy/ads';
import { C } from '../ui/theme';
import { INITIAL_BANNER, reduceBanner } from './bannerPolicy';
import { ensureConsent } from './consent';
import { useMonetization } from './MonetizationProvider';
import { ADMOB_BANNER_UNIT_ID, ADS_USE_TEST_UNITS } from './runtime';

export const FORMAT: AdFormat = 'banner_rodape';

const LOAD_MS = 8000;
const RETRY_MS = 30_000;

const UNIT_ID = ADS_USE_TEST_UNITS || !ADMOB_BANNER_UNIT_ID ? TestIds.ADAPTIVE_BANNER : ADMOB_BANNER_UNIT_ID;

export function AnchoredBanner() {
  const { adsRemoved } = useMonetization();
  const [{ attempt, phase }, dispatch] = useReducer(reduceBanner, INITIAL_BANNER);

  useEffect(() => {
    if (adsRemoved) return;
    let alive = true;
    void ensureConsent().then((ok) => {
      if (alive) dispatch({ type: 'consent', attempt, ok });
    });
    return () => {
      alive = false;
    };
  }, [adsRemoved, attempt]);

  useEffect(() => {
    if (phase !== 'loading') return;
    const t = setTimeout(() => dispatch({ type: 'failed', attempt }), LOAD_MS);
    return () => clearTimeout(t);
  }, [phase, attempt]);

  useEffect(() => {
    if (adsRemoved) return;
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') dispatch({ type: 'retry' });
    });
    return () => sub.remove();
  }, [adsRemoved]);

  useEffect(() => {
    if (adsRemoved || (phase !== 'blocked' && phase !== 'failed')) return;
    const t = setTimeout(() => {
      if (AppState.currentState === 'active') dispatch({ type: 'retry' });
    }, RETRY_MS);
    return () => clearTimeout(t);
  }, [adsRemoved, phase, attempt]);

  if (adsRemoved || (phase !== 'loading' && phase !== 'shown')) return null;
  return (
    <View style={phase === 'shown' ? styles.host : styles.pending}>
      <BannerAd
        key={attempt}
        unitId={UNIT_ID}
        size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        onAdLoaded={() => dispatch({ type: 'loaded', attempt })}
        onAdFailedToLoad={() => dispatch({ type: 'failed', attempt })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  host: { alignItems: 'center', backgroundColor: C.line },
  pending: { position: 'absolute', bottom: 0, opacity: 0.01, width: '100%', pointerEvents: 'none' },
});
