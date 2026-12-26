import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Alert, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { SECAO_LABEL } from '../domain/catalog';
import { formatQty, groupItens, listaTexto } from '../domain/format';
import { carneKg, findSaved, progresso, savedLines, type SavedId, type SavedLine } from '../domain/saved';
import { reviewAfterSuccess } from '../review/askReview';
import { nav, saved, useSaved } from '../store/stores';
import { cta, savedCopy } from './copy';
import { PressScale, ScreenHeader } from './kit';
import { ItemIcon } from './icons';
import { NameSheet } from './NameSheet';
import { metaOf } from './SavedList';
import { C } from './theme';

export function SavedDetail({ screen }: { screen: { name: 'saved'; id: SavedId } }) {
  const c = findSaved(useSaved(), screen.id);
  const [renaming, setRenaming] = useState(false);
  if (!c) return null;
  const lines = savedLines(c);
  const p = progresso(c);

  const share = () => void Share.share({ message: listaTexto({ titulo: c.nome, meta: metaOf(c), itens: lines }) });
  const remove = () =>
    Alert.alert(savedCopy.removeTitle, savedCopy.removeBody, [
      { text: savedCopy.cancel, style: 'cancel' },
      { text: savedCopy.remove, style: 'destructive', onPress: () => saved({ type: 'remove', id: c.id }) },
    ]);

  return (
    <View style={styles.root}>
      <ScreenHeader
        title={c.nome}
        onBack={() => nav({ type: 'pop' })}
        right={
          <PressScale onPress={share} style={styles.headerBtn} accessibilityRole="button" accessibilityLabel={cta.share}>
            <Ionicons name="share-social-outline" size={22} color={C.ink} />
          </PressScale>
        }
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.meta}>
          {metaOf(c)} · {formatQty(carneKg(c), 'kg')} de carne
        </Text>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${(p.comprados / p.total) * 100}%` }]} />
        </View>
        <Text style={styles.meta}>{savedCopy.progress(p.comprados, p.total)}</Text>

        {groupItens(lines).map((g) => (
          <View key={g.secao} style={styles.section}>
            <Text style={styles.sectionTitle}>{SECAO_LABEL[g.secao]}</Text>
            <View style={styles.group}>
              {g.itens.map((l, i) => (
                <CheckRow
                  key={l.id}
                  line={l}
                  divided={i > 0}
                  onPress={() => {
                    saved({ type: 'setComprado', id: c.id, item: l.id, comprado: !l.comprado });
                    if (!l.comprado && p.comprados + 1 === p.total) void reviewAfterSuccess();
                  }}
                />
              ))}
            </View>
          </View>
        ))}

        <View style={styles.actions}>
          <Action icon="create-outline" label={savedCopy.editQty} onPress={() => nav({ type: 'push', screen: { name: 'savedEdit', id: c.id } })} />
          <Action icon="share-social-outline" label={cta.share} onPress={share} />
          <Action icon="refresh-outline" label={savedCopy.uncheckAll} onPress={() => saved({ type: 'desmarcarTudo', id: c.id })} />
          <Action icon="pencil-outline" label={savedCopy.rename} onPress={() => setRenaming(true)} />
          <Action icon="trash-outline" label={savedCopy.remove} onPress={remove} danger />
        </View>
      </ScrollView>
      <NameSheet
        visible={renaming}
        initial={c.nome}
        title={savedCopy.nameTitleRename}
        onConfirm={(nome) => {
          saved({ type: 'rename', id: c.id, nome });
          setRenaming(false);
        }}
        onCancel={() => setRenaming(false)}
      />
    </View>
  );
}

function CheckRow({ line, divided, onPress }: { line: SavedLine; divided: boolean; onPress: () => void }) {
  return (
    <PressScale
      haptic="light"
      onPress={onPress}
      style={[styles.row, divided && styles.divided, line.comprado && styles.rowDone]}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: line.comprado }}
      accessibilityLabel={`${line.nome}, ${formatQty(line.quantidade, line.unidade)}`}
    >
      <View style={[styles.box, line.comprado && styles.boxOn]}>
        {line.comprado ? <Ionicons name="checkmark" size={16} color={C.card} /> : null}
      </View>
      <ItemIcon id={line.id} size={26} />
      <View style={styles.nameCol}>
        <Text style={[styles.name, line.comprado && styles.done]}>{line.nome}</Text>
        {line.editado ? <Text style={styles.tag}>{savedCopy.edited}</Text> : null}
      </View>
      <Text style={[styles.qty, line.comprado && styles.done]}>{formatQty(line.quantidade, line.unidade)}</Text>
    </PressScale>
  );
}

function Action({
  icon,
  label,
  onPress,
  danger = false,
}: {
  icon: 'create-outline' | 'share-social-outline' | 'refresh-outline' | 'pencil-outline' | 'trash-outline';
  label: string;
  onPress: () => void;
  danger?: boolean;
}) {
  const color = danger ? C.accent : C.ink;
  return (
    <PressScale haptic="selection" onPress={onPress} style={styles.action} accessibilityRole="button">
      <Ionicons name={icon} size={20} color={color} />
      <Text style={[styles.actionTxt, { color }]}>{label}</Text>
    </PressScale>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  headerBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' },
  scroll: { paddingHorizontal: 20, paddingBottom: 32 },
  meta: { color: C.muted, fontSize: 14, marginTop: 4 },
  track: { height: 8, borderRadius: 99, backgroundColor: C.line, overflow: 'hidden', marginTop: 12 },
  fill: { height: 8, backgroundColor: C.ok },
  section: { marginTop: 18 },
  sectionTitle: { color: C.muted, fontWeight: '800', fontSize: 12, letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 8 },
  group: { backgroundColor: C.card, borderRadius: 20, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, paddingHorizontal: 14, minHeight: 52 },
  divided: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line },
  rowDone: { opacity: 0.6 },
  box: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  boxOn: { backgroundColor: C.ok, borderColor: C.ok },
  nameCol: { flex: 1, alignItems: 'flex-start', gap: 4 },
  name: { color: C.ink, fontWeight: '700', fontSize: 16 },
  done: { textDecorationLine: 'line-through' },
  tag: { color: C.accent, backgroundColor: C.accentSoft, fontSize: 11, fontWeight: '800', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6, overflow: 'hidden' },
  qty: { color: C.ink, fontWeight: '800', fontSize: 16 },
  actions: { marginTop: 24, backgroundColor: C.card, borderRadius: 20, paddingVertical: 4 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, paddingHorizontal: 16 },
  actionTxt: { fontWeight: '700', fontSize: 16 },
});
