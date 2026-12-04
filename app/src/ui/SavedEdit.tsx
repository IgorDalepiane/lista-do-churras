// No draft and no Save button: each field commits on blur. Android back with the keyboard open
// dismisses it first (backOutcome), which blurs the field, so back never drops an edit.
import { useState } from 'react';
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
        <Text style={styles.hint}>{savedCopy.editHint}</Text>
        {savedLines(c).map((l) => (
          <QtyRow
            key={`${l.id}:${l.quantidade}`}
            line={l}
            onCommit={(quantidade) => saved({ type: 'setQuantidade', id, item: l.id, quantidade })}
          />
        ))}
        <PressScale haptic="selection" onPress={recalc} style={styles.recalc} accessibilityRole="button">
          <Text style={styles.recalcTxt}>{savedCopy.recalc}</Text>
        </PressScale>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/** Keyed by the stored quantity, so a commit or a recalcular resets the field's text. */
function QtyRow({ line, onCommit }: { line: SavedLine; onCommit: (q: number) => void }) {
  const [text, setText] = useState(formatNum(line.quantidade, line.unidade));
  const commit = () => {
    const q = parseQuantidade(text, line.unidade);
    if (q === null || q === line.quantidade) setText(formatNum(line.quantidade, line.unidade));
    else onCommit(q);
  };
  return (
    <View style={styles.row}>
      <ItemIcon id={line.id} size={26} />
      <View style={{ flex: 1 }}>
        <Text style={styles.name}>{line.nome}</Text>
        {line.editado ? (
          <PressScale haptic="selection" onPress={() => onCommit(line.calculado)} accessibilityRole="button" hitSlop={8}>
            <Text style={styles.reset}>{savedCopy.backTo(formatQty(line.calculado, line.unidade))}</Text>
          </PressScale>
        ) : null}
      </View>
      <TextInput
        value={text}
        onChangeText={setText}
        onBlur={commit}
        onSubmitEditing={commit}
        keyboardType={line.unidade === 'un' ? 'number-pad' : 'decimal-pad'}
        selectTextOnFocus
        style={styles.input}
        accessibilityLabel={`${line.nome} em ${line.unidade}`}
      />
      <Text style={styles.unit}>{line.unidade}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  scroll: { paddingHorizontal: 20, paddingBottom: 32 },
  hint: { color: C.muted, fontSize: 15, marginBottom: 12, lineHeight: 21 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.card, borderRadius: 16, paddingVertical: 10, paddingHorizontal: 14, marginBottom: 8 },
  name: { color: C.ink, fontWeight: '700', fontSize: 16 },
  reset: { color: C.accent, fontWeight: '700', fontSize: 13, marginTop: 2 },
  input: { width: 84, height: 44, borderRadius: 12, backgroundColor: C.bg, color: C.ink, textAlign: 'right', paddingHorizontal: 10, fontSize: 17, fontWeight: '700' },
  unit: { width: 22, color: C.muted, fontWeight: '700' },
  recalc: { marginTop: 20, borderRadius: 999, borderWidth: 2, borderColor: C.accent, paddingVertical: 14, alignItems: 'center' },
  recalcTxt: { color: C.accent, fontWeight: '800', fontSize: 16 },
});
