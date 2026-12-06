import { useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { articlesByTipo, minutosDeLeitura, TIPO_LABEL, type Article } from '../content';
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
    </ScrollView>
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
});
