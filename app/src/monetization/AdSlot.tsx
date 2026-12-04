import { StyleSheet, View } from 'react-native';
import { PaywallCard, type PayProps } from './Fallback';

export function AdSlot(props: PayProps) {
  if (props.adsRemoved) return null;
  return (
    <View style={styles.wrap}>
      <PaywallCard {...props} />
    </View>
  );
}

const styles = StyleSheet.create({ wrap: { marginTop: 16 } });
