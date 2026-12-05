import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { adsCopy } from '../ui/copy';
import { PressScale } from '../ui/kit';
import { C } from '../ui/theme';

export type PayProps = {
  adsRemoved: boolean;
  priceLabel: string;
  busy: boolean;
  onRemoveAds: () => void;
  onRestore: () => void;
};

export function PaywallCard({ priceLabel, busy, onRemoveAds, onRestore }: PayProps) {
  return (
    <View style={styles.card} accessibilityLabel={adsCopy.title}>
      <Text style={styles.kicker}>{adsCopy.kicker}</Text>
      <Text style={styles.title}>{adsCopy.title}</Text>
      <View style={styles.priceRow}>
        <Text style={styles.price}>{priceLabel}</Text>
        <Text style={styles.priceNote}>{adsCopy.priceNote}</Text>
      </View>
      <Text style={styles.body}>{adsCopy.body}</Text>
      <PressScale
        onPress={onRemoveAds}
        disabled={busy}
        haptic="selection"
        style={[styles.buy, busy && styles.buyOff]}
        accessibilityRole="button"
        accessibilityLabel={`${adsCopy.buy}, ${priceLabel}`}
      >
        <Text style={styles.buyTxt}>{adsCopy.buy}</Text>
      </PressScale>
      {Platform.OS === 'ios' && (
        <Pressable
          onPress={onRestore}
          disabled={busy}
          style={styles.restore}
          accessibilityRole="button"
        >
          <Text style={styles.restoreTxt}>{adsCopy.restore}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    backgroundColor: C.card,
    padding: 16,
    borderWidth: 1,
    borderColor: C.line,
  },
  kicker: {
    color: C.accent,
    fontWeight: '700',
    fontSize: 12,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  title: { color: C.ink, fontWeight: '800', fontSize: 22, marginTop: 8, letterSpacing: -0.4 },
  priceRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 8, marginTop: 10 },
  price: { color: C.ink, fontWeight: '800', fontSize: 28 },
  priceNote: { color: C.muted, fontSize: 14 },
  body: { color: C.muted, marginTop: 8, lineHeight: 21, fontSize: 14 },
  buy: {
    marginTop: 16,
    backgroundColor: C.accent,
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: 'center',
    minHeight: 48,
    justifyContent: 'center',
  },
  buyOff: { backgroundColor: C.ctaOff },
  buyTxt: { color: C.card, fontWeight: '800', fontSize: 19 },
  restore: { marginTop: 6, marginBottom: -8, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  restoreTxt: { color: C.accent, fontWeight: '700', fontSize: 14 },
});
