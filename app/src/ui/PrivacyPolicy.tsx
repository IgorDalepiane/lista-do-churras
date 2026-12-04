import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { privacy } from './copy';
import { ScreenHeader } from './kit';
import { C } from './theme';

export function PrivacyPolicy({ onBack, footer }: { onBack?: () => void; footer?: ReactNode }) {
  return (
    <View style={styles.root}>
      {onBack ? <ScreenHeader title={privacy.title} onBack={onBack} /> : null}
      <ScrollView contentContainerStyle={styles.scroll}>
        {onBack ? null : <Text style={styles.title}>{privacy.title}</Text>}
        <Text style={styles.body}>{privacy.intro}</Text>
        {privacy.sections.map((s) => (
          <View key={s.heading} style={styles.block}>
            <Text style={styles.heading}>{s.heading}</Text>
            <Text style={styles.body}>{s.body}</Text>
          </View>
        ))}
        {footer}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  scroll: { paddingHorizontal: 20, paddingBottom: 40 },
  title: { color: C.ink, fontSize: 30, fontWeight: '800', letterSpacing: -0.7, marginTop: 8 },
  heading: { color: C.ink, fontWeight: '800', fontSize: 16, marginBottom: 8 },
  body: { color: C.muted, fontSize: 16, lineHeight: 24 },
  block: { marginTop: 22 },
});
