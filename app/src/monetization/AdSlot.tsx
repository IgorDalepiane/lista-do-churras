import { StyleSheet, View } from 'react-native';
import { PaywallCard, type PayProps } from './Fallback';

/** The list step's remove-ads invite. The banner itself is AnchoredBanner, under every screen. */
export function AdSlot(props: PayProps) {
  if (props.adsRemoved) return null;
  return (
    <View style={styles.wrap}>
      <PaywallCard {...props} />
    </View>
  );
}

const styles = StyleSheet.create({ wrap: { marginTop: 16 } });
