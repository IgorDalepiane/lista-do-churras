// The `lista` step: hero, grouped lines, the remove-ads card, and the list actions.
import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { Share, StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { SECAO_LABEL } from '../domain/catalog';
import { formatQty, groupItens, listaTexto, type ShareDoc } from '../domain/format';
import { findSaved, newSavedId, nomePadrao, type SavedId } from '../domain/saved';
import type { ChurrascoInput, ListaOk } from '../domain/types';
import { AdSlot } from '../monetization/AdSlot';
import { useMonetization } from '../monetization/MonetizationProvider';
import { reviewAfterSuccess } from '../review/askReview';
import { nav, saved, useSaved } from '../store/stores';
import { cta, listaCopy, savedCopy } from './copy';
import { CtaPressable, PressScale } from './kit';
import { ListaRow } from './ListaRow';
import { NameSheet } from './NameSheet';
import { enterHero, useReduceMotion } from './motion';
import { C } from './theme';

export function ListaResult({ input, lista, onRestart }: { input: ChurrascoInput; lista: ListaOk; onRestart: () => void }) {
  const reduceMotion = useReduceMotion();
  const monetization = useMonetization();
  const [copied, setCopied] = useState(false);
  const [naming, setNaming] = useState<{ id: SavedId; at: number } | null>(null);
  const [savedAs, setSavedAs] = useState<{ key: string; id: SavedId } | null>(null);
  const savedState = useSaved();
  const people = input.homens + input.mulheres + input.criancas;
  const meta = listaCopy.meta(people, input.horas);
  const doc: ShareDoc = { titulo: 'Lista do Churras', meta, itens: lista.itens };
  const key = inputKey(input);
  const savedId = savedAs?.key === key && findSaved(savedState, savedAs.id) ? savedAs.id : null;

  async function copyLista() {
    await Clipboard.setStringAsync(listaTexto(doc));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function confirmSave(nome: string) {
    if (!naming) return;
    saved({ type: 'create', id: naming.id, nome, at: naming.at, input, lista });
    setSavedAs({ key, id: naming.id });
    setNaming(null);
    nav({ type: 'push', screen: { name: 'saved', id: naming.id } });
    void reviewAfterSuccess();
  }

  async function share() {
    const r = await Share.share({ message: listaTexto(doc) });
    if (r.action === Share.sharedAction) void reviewAfterSuccess();
  }

  return (
    <>
      <Animated.View entering={reduceMotion ? undefined : enterHero} style={styles.heroCard}>
        <Text style={styles.heroKicker}>{listaCopy.heroKicker}</Text>
        <Text style={styles.hero}>{formatQty(lista.carneKg, 'kg')}</Text>
        <Text style={styles.heroSub}>{listaCopy.ofMeat}</Text>
        <Text style={styles.heroMeta}>{meta}</Text>
      </Animated.View>

      {groupItens(lista.itens).map((g) => (
        <View key={g.secao} style={styles.section}>
          <Text style={styles.sectionTitle}>{SECAO_LABEL[g.secao]}</Text>
          {g.itens.map((item) => (
            <ListaRow key={item.id} item={item} />
          ))}
        </View>
      ))}

      <AdSlot
        adsRemoved={monetization.adsRemoved}
        priceLabel={monetization.priceLabel}
        busy={monetization.busy}
        onRemoveAds={() => void monetization.removeAds()}
        onRestore={() => void monetization.restore()}
        onPrivacy={() => nav({ type: 'push', screen: { name: 'privacy' } })}
      />
      <CtaPressable
        enabled
        haptic="selection"
        onPress={() =>
          savedId
            ? nav({ type: 'push', screen: { name: 'saved', id: savedId } })
            : setNaming({ id: newSavedId(), at: Date.now() })
        }
        style={[styles.cta, styles.first]}
        accessibilityRole="button"
      >
        <Text style={styles.ctaTxt}>{savedId ? cta.openSaved : cta.save}</Text>
      </CtaPressable>
      <View style={styles.row}>
        <PressScale
          haptic="selection"
          onPress={() => void share()}
          style={styles.secondary}
          accessibilityRole="button"
        >
          <Text style={styles.secondaryTxt}>{cta.share}</Text>
        </PressScale>
        <CtaPressable
          enabled
          success={copied}
          haptic="success"
          onPress={copyLista}
          style={[styles.secondary, styles.secondaryFill]}
          accessibilityRole="button"
        >
          <Text style={styles.ctaTxt}>{copied ? cta.copied : cta.copy}</Text>
        </CtaPressable>
      </View>
      <PressScale haptic="selection" onPress={onRestart} style={styles.ghostLink} accessibilityRole="button">
        <Text style={styles.link}>{cta.startOver}</Text>
      </PressScale>
      <NameSheet
        visible={naming !== null}
        initial={naming ? nomePadrao(naming.at) : ''}
        title={savedCopy.nameTitleSave}
        onConfirm={confirmSave}
        onCancel={() => setNaming(null)}
      />
    </>
  );
}

/** Same answers, same key: the button offers to open the churrasco saved from them. */
export function inputKey(input: ChurrascoInput): string {
  return JSON.stringify(input);
}

export const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10, marginTop: 10 },
  secondary: {
    flex: 1,
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: C.ink,
  },
  secondaryFill: { borderWidth: 0, paddingVertical: 16 },
  secondaryTxt: { color: C.ink, fontWeight: '800', fontSize: 16 },
  heroCard: { backgroundColor: C.ink, borderRadius: 24, padding: 22, marginBottom: 8 },
  heroKicker: { color: '#E7E1D8', fontWeight: '700', fontSize: 12, letterSpacing: 1, textTransform: 'uppercase' },
  hero: { color: C.card, fontSize: 40, fontWeight: '800', marginTop: 6, letterSpacing: -1 },
  heroSub: { color: '#C9C3BB', fontSize: 16, marginTop: 2 },
  heroMeta: { color: '#E7E1D8', marginTop: 14, fontWeight: '600' },
  section: { marginTop: 18 },
  sectionTitle: {
    color: C.muted,
    fontWeight: '800',
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  first: { marginTop: 28 },
  cta: { backgroundColor: C.ink, borderRadius: 999, paddingVertical: 16, alignItems: 'center' },
  ctaTxt: { color: C.card, fontWeight: '800', fontSize: 16 },
  ghostLink: { paddingVertical: 12 },
  link: { color: C.accent, fontWeight: '700', textAlign: 'center' },
});
