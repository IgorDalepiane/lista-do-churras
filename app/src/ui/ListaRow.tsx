import { StyleSheet, Text, View } from 'react-native';
import type { ListaItem } from '../domain/types';
import { formatQty } from '../domain/format';
import { ItemIcon } from './icons';
import { C } from './theme';

export function ListaRow({ item, divided }: { item: ListaItem; divided: boolean }) {
  const qty = formatQty(item.quantidade, item.unidade);
  return (
    <View style={[styles.row, divided && styles.divided]} accessible accessibilityLabel={`${item.nome}, ${qty}`}>
      <ItemIcon id={item.id} size={26} />
      <Text style={styles.name}>{item.nome}</Text>
      <Text style={styles.qty}>{qty}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, paddingHorizontal: 14, minHeight: 52 },
  divided: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
  name: { flex: 1, color: C.ink, fontWeight: '700', fontSize: 16 },
  qty: { color: C.ink, fontWeight: '800', fontSize: 16 },
});
