import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { articlesByTipo, minutosDeLeitura, TIPO_LABEL, type Article } from '../content';
import { openStoreListing } from '../review/askReview';
import { nav } from '../store/stores';
import { contentCopy } from './copy';
import { PressScale, Segmented } from './kit';
import { C } from './theme';

export function ContentHome() {
  const groups = articlesByTipo();
  const [tipo, setTipo] = useState<Article['tipo']>(groups[0]?.tipo ?? 'guia');
  const artigos = groups.find((g) => g.tipo === tipo)?.artigos ?? [];
  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.scroll}>
      <Text style={styles.title}>{contentCopy.title}</Text>
      {groups.length > 1 ? (
        <Segmented
          options={groups.map((g) => ({ id: g.tipo, label: TIPO_LABEL[g.tipo] }))}
          value={tipo}
          onChange={(id) => setTipo(id === 'receita' ? 'receita' : 'guia')}
        />
      ) : null}
      {artigos.map((a) => (
        <PressScale
          key={a.slug}
          haptic="selection"
          style={styles.card}
          onPress={() => nav({ type: 'push', screen: { name: 'article', slug: a.slug } })}
          accessibilityRole="button"
        >
          <Text style={styles.cardTitle}>{a.titulo}</Text>
          <Text style={styles.cardBody} numberOfLines={2}>
            {a.descricao}
          </Text>
          <Text style={styles.cardMeta}>{contentCopy.minutes(minutosDeLeitura(a))}</Text>
        </PressScale>
      ))}
      <View style={styles.footer}>
        <Row icon="star-outline" label={contentCopy.rate} onPress={() => void openStoreListing()} />
        <Row icon="lock-closed-outline" label={contentCopy.privacy} onPress={() => nav({ type: 'push', screen: { name: 'privacy' } })} />
      </View>
    </ScrollView>
  );
}

function Row({ icon, label, onPress }: { icon: 'lock-closed-outline' | 'star-outline'; label: string; onPress: () => void }) {
  return (
    <PressScale haptic="selection" onPress={onPress} style={styles.row} accessibilityRole="button">
      <Ionicons name={icon} size={20} color={C.ink} />
      <Text style={styles.rowTxt}>{label}</Text>
      <Ionicons name="chevron-forward" size={18} color={C.muted} />
    </PressScale>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  scroll: { paddingHorizontal: 20, paddingBottom: 32, gap: 12 },
  title: { color: C.ink, fontSize: 30, fontWeight: '800', letterSpacing: -0.7, marginTop: 16 },
  card: { backgroundColor: C.card, borderRadius: 20, padding: 16 },
  cardTitle: { color: C.ink, fontSize: 17, fontWeight: '800' },
  cardBody: { color: C.muted, fontSize: 15, marginTop: 4, lineHeight: 21 },
  cardMeta: { color: C.accent, fontSize: 13, fontWeight: '700', marginTop: 8 },
  footer: { backgroundColor: C.card, borderRadius: 20, paddingVertical: 4, marginTop: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, paddingHorizontal: 16 },
  rowTxt: { flex: 1, color: C.ink, fontWeight: '700', fontSize: 16 },
});
