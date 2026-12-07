import { StyleSheet, Text, View } from 'react-native';
import type { ListaItem } from '../domain/types';
import { formatQty } from '../domain/format';
import { ItemIcon } from './icons';
import { C } from './theme';

export function ListaRow({ item }: { item: ListaItem }) {
  const qty = formatQty(item.quantidade, item.unidade);
  return (
    <View style={styles.card} accessible accessibilityLabel={`${item.nome}, ${qty}`}>
      <View style={styles.head}>
        <View style={styles.iconWrap}>
          <ItemIcon id={item.id} size={22} />
        </View>
        <Text style={styles.name}>{item.nome}</Text>
        <Text style={styles.qty}>{qty}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: C.card,
    borderRadius: 20,
    padding: 16,
    marginBottom: 10,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: C.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { flex: 1, color: C.ink, fontWeight: '700', fontSize: 16 },
  qty: { color: C.ink, fontWeight: '800', fontSize: 16 },
});
