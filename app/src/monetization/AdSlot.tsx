import { StyleSheet, View } from 'react-native';
import { PaywallCard, type PayProps } from './Fallback';
import { REMOVE_ADS_FOR_SALE } from './sale';

export function AdSlot(props: PayProps) {
  if (!REMOVE_ADS_FOR_SALE || props.adsRemoved) return null;
  return (
    <View style={styles.wrap}>
      <PaywallCard {...props} />
    </View>
  );
}

const styles = StyleSheet.create({ wrap: { marginTop: 16 } });
