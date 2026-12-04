import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { getArticle, minutosDeLeitura, TIPO_LABEL, type ArticleSlug, type Receita } from '../content';
import { nav } from '../store/stores';
import { ArticleBlocks } from './ArticleBlocks';
import { contentCopy } from './copy';
import { ScreenHeader } from './kit';
import { C } from './theme';

export function ArticleScreen({ screen }: { screen: { name: 'article'; slug: ArticleSlug } }) {
  const a = getArticle(screen.slug);
  return (
    <View style={styles.root}>
      <ScreenHeader title={TIPO_LABEL[a.tipo]} onBack={() => nav({ type: 'pop' })} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.h1} accessibilityRole="header">
          {a.titulo}
        </Text>
        <Text style={styles.meta}>{contentCopy.minutes(minutosDeLeitura(a))}</Text>
        {a.tipo === 'receita' ? <RecipeBox r={a.receita} /> : null}
        <ArticleBlocks blocks={a.corpo} />
      </ScrollView>
    </View>
  );
}

function RecipeBox({ r }: { r: Receita['receita'] }) {
  return (
    <View style={styles.box}>
      <Text style={styles.meta}>{contentCopy.recipeMeta(r.rendimento, r.preparoMin, r.cozimentoMin)}</Text>
      <Text style={styles.h2}>{contentCopy.ingredients}</Text>
      {r.ingredientes.map((i) => (
        <Text key={i} style={styles.item}>
          • {i}
        </Text>
      ))}
      <Text style={styles.h2}>{contentCopy.steps}</Text>
      {r.passos.map((p, n) => (
        <Text key={p} style={styles.item}>
          {n + 1}. {p}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  scroll: { paddingHorizontal: 20, paddingBottom: 40 },
  h1: { color: C.ink, fontSize: 28, fontWeight: '800', letterSpacing: -0.6, marginTop: 4 },
  meta: { color: C.muted, fontSize: 14, marginTop: 6, marginBottom: 12 },
  box: { backgroundColor: C.card, borderRadius: 20, padding: 16, marginBottom: 16 },
  h2: { color: C.ink, fontSize: 18, fontWeight: '800', marginTop: 10, marginBottom: 6 },
  item: { color: C.ink, fontSize: 16, lineHeight: 24, marginBottom: 4 },
});
