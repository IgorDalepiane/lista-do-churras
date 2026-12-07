import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { formatNum, formatQty, parseQuantidade } from '../domain/format';
import { findSaved, savedLines, type SavedId, type SavedLine } from '../domain/saved';
import { nav, saved, useSaved } from '../store/stores';
import { savedCopy } from './copy';
import { PressScale, ScreenHeader } from './kit';
import { ItemIcon } from './icons';
import { C } from './theme';

export function SavedEdit({ screen }: { screen: { name: 'savedEdit'; id: SavedId } }) {
  const c = findSaved(useSaved(), screen.id);
  if (!c) return null;
  const id = c.id;

  const recalc = () =>
    Alert.alert(savedCopy.recalcTitle, savedCopy.recalcBody, [
      { text: savedCopy.cancel, style: 'cancel' },
      { text: savedCopy.recalcConfirm, style: 'destructive', onPress: () => saved({ type: 'recalcular', id }) },
    ]);

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScreenHeader title={savedCopy.editTitle} onBack={() => nav({ type: 'pop' })} />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.group}>
          {savedLines(c).map((l, i) => (
            <QtyRow
              key={l.id}
              line={l}
              divided={i > 0}
              onCommit={(quantidade) => saved({ type: 'setQuantidade', id, item: l.id, quantidade })}
            />
          ))}
        </View>
        <PressScale haptic="selection" onPress={recalc} style={styles.recalc} accessibilityRole="button">
          <Text style={styles.recalcTxt}>{savedCopy.recalc}</Text>
        </PressScale>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function QtyRow({ line, divided, onCommit }: { line: SavedLine; divided: boolean; onCommit: (q: number) => void }) {
  const { quantidade, unidade } = line;
  const [text, setText] = useState(() => formatNum(quantidade, unidade));
  useEffect(() => {
    setText((t) => (parseQuantidade(t, unidade) === quantidade ? t : formatNum(quantidade, unidade)));
  }, [quantidade, unidade]);
  const change = (t: string) => {
    setText(t);
    const q = parseQuantidade(t, unidade);
    if (q !== null && q !== quantidade) onCommit(q);
  };
  const restore = () => setText(formatNum(quantidade, unidade));
  return (
    <View style={[styles.row, divided && styles.divided]}>
      <ItemIcon id={line.id} size={26} />
      <View style={{ flex: 1 }}>
        <Text style={styles.name}>{line.nome}</Text>
        {line.editado ? (
          <PressScale haptic="selection" onPress={() => onCommit(line.calculado)} accessibilityRole="button" hitSlop={8}>
            <Text style={styles.reset}>{savedCopy.backTo(formatQty(line.calculado, line.unidade))}</Text>
          </PressScale>
        ) : null}
      </View>
      <View style={styles.field}>
        <TextInput
          value={text}
          onChangeText={change}
          onBlur={restore}
          onSubmitEditing={restore}
          keyboardType={line.unidade === 'un' ? 'number-pad' : 'decimal-pad'}
          selectTextOnFocus
          style={styles.input}
          accessibilityLabel={`${line.nome} em ${line.unidade}`}
        />
        <Text style={styles.unit}>{line.unidade}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  scroll: { paddingHorizontal: 20, paddingTop: 4, paddingBottom: 32 },
  group: { backgroundColor: C.card, borderRadius: 20, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, paddingHorizontal: 14 },
  divided: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
  name: { color: C.ink, fontWeight: '700', fontSize: 16 },
  reset: { color: C.accent, fontWeight: '700', fontSize: 13, marginTop: 2 },
  field: { flexDirection: 'row', alignItems: 'center', width: 96, height: 44, borderRadius: 12, backgroundColor: C.bg, paddingRight: 10 },
  input: { flex: 1, height: 44, color: C.ink, textAlign: 'right', paddingLeft: 8, paddingRight: 4, fontSize: 17, fontWeight: '700' },
  unit: { color: C.muted, fontWeight: '700' },
  recalc: { marginTop: 20, borderRadius: 999, borderWidth: 2, borderColor: C.accent, paddingVertical: 14, alignItems: 'center' },
  recalcTxt: { color: C.accent, fontWeight: '800', fontSize: 16 },
});
