import Ionicons from '@expo/vector-icons/Ionicons';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { formatQty } from '../domain/format';
import { carneKg, progresso, type SavedChurrasco } from '../domain/saved';
import { nav, useSaved } from '../store/stores';
import { listaCopy, savedCopy } from './copy';
import { CtaPressable, PressScale } from './kit';
import { C } from './theme';

export function metaOf(c: SavedChurrasco): string {
  const { homens, mulheres, criancas, horas } = c.input;
  return listaCopy.meta(homens + mulheres + criancas, horas);
}

export function SavedList() {
  const { churrascos } = useSaved();
  return (
    <View style={styles.root}>
      <Text style={styles.title}>{savedCopy.listTitle}</Text>
      {churrascos.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="bookmark-outline" size={40} color={C.muted} />
          <Text style={styles.emptyTitle}>{savedCopy.emptyTitle}</Text>
          <Text style={styles.emptyBody}>{savedCopy.emptyBody}</Text>
          <CtaPressable enabled haptic="selection" onPress={() => nav({ type: 'tab', tab: 'calculadora' })} style={styles.cta}>
            <Text style={styles.ctaTxt}>{savedCopy.emptyCta}</Text>
          </CtaPressable>
        </View>
      ) : (
        <FlatList
          data={churrascos}
          keyExtractor={(c) => c.id}
          contentContainerStyle={styles.list}
          renderItem={({ item: c }) => {
            const p = progresso(c);
            return (
              <PressScale
                haptic="selection"
                style={styles.card}
                onPress={() => nav({ type: 'push', screen: { name: 'saved', id: c.id } })}
                accessibilityRole="button"
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{c.nome}</Text>
                  <Text style={styles.meta}>{metaOf(c)}</Text>
                  <Text style={styles.kg}>{savedCopy.carne(formatQty(carneKg(c), 'kg'))}</Text>
                  <View style={styles.track}>
                    <View style={[styles.fill, { width: `${(p.comprados / p.total) * 100}%` }]} />
                  </View>
                  <Text style={styles.meta}>{savedCopy.progress(p.comprados, p.total)}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={C.muted} />
              </PressScale>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  title: { color: C.ink, fontSize: 30, fontWeight: '800', letterSpacing: -0.7, marginTop: 16, marginHorizontal: 20, marginBottom: 8 },
  list: { paddingHorizontal: 20, paddingBottom: 24 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.card, borderRadius: 20, padding: 16, marginTop: 12 },
  name: { color: C.ink, fontSize: 17, fontWeight: '800' },
  meta: { color: C.muted, fontSize: 14, marginTop: 2 },
  kg: { color: C.ink, fontWeight: '700', marginTop: 6 },
  track: { height: 6, borderRadius: 99, backgroundColor: C.line, overflow: 'hidden', marginTop: 10 },
  fill: { height: 6, backgroundColor: C.ok },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, gap: 10 },
  emptyTitle: { color: C.ink, fontSize: 20, fontWeight: '800' },
  emptyBody: { color: C.muted, fontSize: 16, textAlign: 'center', lineHeight: 23 },
  cta: { marginTop: 12, backgroundColor: C.ink, borderRadius: 999, paddingVertical: 14, paddingHorizontal: 28 },
  ctaTxt: { color: C.card, fontWeight: '800', fontSize: 16 },
});
