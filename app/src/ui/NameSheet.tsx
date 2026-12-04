// Alert.prompt is iOS-only, so naming uses a small modal with one field.
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { savedCopy } from './copy';
import { PressScale } from './kit';
import { C } from './theme';

export function NameSheet({
  visible,
  initial,
  title,
  onConfirm,
  onCancel,
}: {
  visible: boolean;
  initial: string;
  title: string;
  onConfirm: (nome: string) => void;
  onCancel: () => void;
}) {
  const [nome, setNome] = useState(initial);
  const input = useRef<TextInput>(null);
  useEffect(() => {
    if (visible) setNome(initial);
  }, [visible, initial]);

  // autoFocus does not focus inside an Android Modal, so focus once it is shown.
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel} onShow={() => input.current?.focus()}>
      <KeyboardAvoidingView style={styles.backdrop} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onCancel} accessibilityLabel={savedCopy.cancel} />
        <View style={styles.sheet}>
          <Text style={styles.title}>{title}</Text>
          <TextInput
            value={nome}
            onChangeText={setNome}
            ref={input}
            selectTextOnFocus
            maxLength={60}
            style={styles.input}
            returnKeyType="done"
            onSubmitEditing={() => onConfirm(nome)}
            accessibilityLabel={title}
          />
          <View style={styles.row}>
            <PressScale onPress={onCancel} style={styles.ghost} accessibilityRole="button">
              <Text style={styles.ghostTxt}>{savedCopy.cancel}</Text>
            </PressScale>
            <PressScale onPress={() => onConfirm(nome)} haptic="success" style={styles.ok} accessibilityRole="button">
              <Text style={styles.okTxt}>{savedCopy.nameConfirm}</Text>
            </PressScale>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'center', backgroundColor: 'rgba(28,25,23,0.45)', padding: 24 },
  sheet: { backgroundColor: C.card, borderRadius: 24, padding: 20 },
  title: { color: C.ink, fontSize: 20, fontWeight: '800', marginBottom: 14 },
  input: { backgroundColor: C.bg, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontSize: 17, color: C.ink },
  row: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 18 },
  ghost: { paddingVertical: 12, paddingHorizontal: 16 },
  ghostTxt: { color: C.muted, fontWeight: '700', fontSize: 16 },
  ok: { backgroundColor: C.ink, borderRadius: 999, paddingVertical: 12, paddingHorizontal: 22 },
  okTxt: { color: C.card, fontWeight: '800', fontSize: 16 },
});
