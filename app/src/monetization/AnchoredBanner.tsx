// One banner for the whole app, rendered once by AppShell above the tab bar, so navigation never
// reloads it. Anchored adaptive, not the large size, so the wizard CTA keeps its room on small
// phones. Until it loads it renders invisibly; on refusal, failure or timeout it takes no space.
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { BannerAd, BannerAdSize, TestIds } from 'react-native-google-mobile-ads';
import type { AdFormat } from '../privacy/ads';
import { C } from '../ui/theme';
import { ensureConsent } from './consent';
import { useMonetization } from './MonetizationProvider';
import { ADMOB_BANNER_UNIT_ID, ADS_USE_TEST_UNITS } from './runtime';

export const FORMAT: AdFormat = 'banner_rodape';

const LOAD_MS = 8000;

const UNIT_ID = ADS_USE_TEST_UNITS || !ADMOB_BANNER_UNIT_ID ? TestIds.ADAPTIVE_BANNER : ADMOB_BANNER_UNIT_ID;

export function AnchoredBanner() {
  const { adsRemoved } = useMonetization();
  const [consentOk, setConsentOk] = useState<boolean | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (adsRemoved) return;
    let alive = true;
    void ensureConsent().then((ok) => {
      if (alive) setConsentOk(ok);
    });
    return () => {
      alive = false;
    };
  }, [adsRemoved]);

  useEffect(() => {
    if (loaded || failed || consentOk !== true) return;
    const t = setTimeout(() => setFailed(true), LOAD_MS);
    return () => clearTimeout(t);
  }, [loaded, failed, consentOk]);

  if (adsRemoved || consentOk !== true || failed) return null;
  return (
    <View style={loaded ? styles.host : styles.pending}>
      <BannerAd
        unitId={UNIT_ID}
        size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        onAdLoaded={() => setLoaded(true)}
        onAdFailedToLoad={() => {
          if (!loaded) setFailed(true);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  host: { alignItems: 'center', backgroundColor: C.line },
  pending: { position: 'absolute', bottom: 0, opacity: 0.01, width: '100%', pointerEvents: 'none' },
});
