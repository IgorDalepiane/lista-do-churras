// The native mirror of content/html.ts: both switch exhaustively on Block['t'].
import { StyleSheet, Text, View } from 'react-native';
import type { Block, Inline } from '../content';
import { nav } from '../store/stores';
import { contentCopy } from './copy';
import { CtaPressable } from './kit';
import { C } from './theme';

export function ArticleBlocks({ blocks }: { blocks: readonly Block[] }) {
  return (
    <View>
      {blocks.map((b, i) => (
        <BlockView key={i} block={b} />
      ))}
    </View>
  );
}

function BlockView({ block: b }: { block: Block }) {
  switch (b.t) {
    case 'p':
      return <Text style={styles.p}>{inlines(b.text)}</Text>;
    case 'h2':
      return (
        <Text style={styles.h2} accessibilityRole="header">
          {b.text}
        </Text>
      );
    case 'ul':
    case 'ol':
      return (
        <View style={styles.list}>
          {b.items.map((item, i) => (
            <View key={i} style={styles.li}>
              <Text style={styles.bullet}>{b.t === 'ul' ? '•' : `${i + 1}.`}</Text>
              <Text style={[styles.p, styles.liText]}>{inlines(item)}</Text>
            </View>
          ))}
        </View>
      );
    case 'dica':
      return (
        <View style={styles.dica}>
          <Text style={styles.p}>
            <Text style={styles.b}>{contentCopy.tip} </Text>
            {inlines(b.text)}
          </Text>
        </View>
      );
    case 'tabela':
      return (
        <View style={styles.table}>
          {[b.head, ...b.rows].map((row, r) => (
            <View key={r} style={[styles.tr, r === 0 && styles.th]}>
              {row.map((cell, c) => (
                <Text key={c} style={[styles.td, r === 0 && styles.b]}>
                  {cell}
                </Text>
              ))}
            </View>
          ))}
        </View>
      );
    case 'faq':
      return (
        <View>
          <Text style={styles.h2}>{contentCopy.faq}</Text>
          {b.items.map((item) => (
            <View key={item.q} style={styles.faqItem}>
              <Text style={styles.q}>{item.q}</Text>
              <Text style={styles.p}>{inlines(item.a)}</Text>
            </View>
          ))}
        </View>
      );
    case 'cta':
      return (
        <CtaPressable enabled haptic="selection" onPress={() => nav({ type: 'tab', tab: 'calculadora' })} style={styles.cta}>
          <Text style={styles.ctaTxt}>{contentCopy.cta}</Text>
        </CtaPressable>
      );
    default: {
      const exhaustive: never = b;
      return exhaustive;
    }
  }
}

function inlines(text: readonly Inline[]) {
  return text.map((x, i) => {
    if (typeof x === 'string') return x;
    if ('b' in x)
      return (
        <Text key={i} style={styles.b}>
          {x.b}
        </Text>
      );
    return (
      <Text
        key={i}
        style={styles.link}
        accessibilityRole="link"
        onPress={() => nav({ type: 'push', screen: { name: 'article', slug: x.link } })}
      >
        {x.text}
      </Text>
    );
  });
}

const styles = StyleSheet.create({
  p: { color: C.ink, fontSize: 17, lineHeight: 26, marginBottom: 12 },
  h2: { color: C.ink, fontSize: 21, fontWeight: '800', marginTop: 16, marginBottom: 8, letterSpacing: -0.3 },
  b: { fontWeight: '800' },
  link: { color: C.accent, fontWeight: '700', textDecorationLine: 'underline' },
  list: { marginBottom: 12 },
  li: { flexDirection: 'row', gap: 8 },
  bullet: { color: C.accent, fontSize: 17, lineHeight: 26, fontWeight: '800', minWidth: 18 },
  liText: { flex: 1, marginBottom: 4 },
  dica: { backgroundColor: C.accentSoft, borderRadius: 16, paddingHorizontal: 14, paddingTop: 12, marginBottom: 12 },
  table: { backgroundColor: C.card, borderRadius: 14, overflow: 'hidden', marginBottom: 14 },
  tr: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: C.line },
  th: { backgroundColor: C.accentSoft },
  td: { flex: 1, color: C.ink, fontSize: 15, paddingVertical: 9, paddingHorizontal: 10 },
  faqItem: { marginBottom: 6 },
  q: { color: C.ink, fontSize: 17, fontWeight: '800', marginBottom: 4 },
  cta: { backgroundColor: C.ink, borderRadius: 999, paddingVertical: 16, alignItems: 'center', marginTop: 12 },
  ctaTxt: { color: C.card, fontWeight: '800', fontSize: 16 },
});
