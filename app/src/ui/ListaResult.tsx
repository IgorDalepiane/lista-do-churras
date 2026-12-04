// The `lista` step: hero, grouped lines, the remove-ads card, and the list actions.
import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { SECAO_LABEL } from '../domain/catalog';
import { formatQty, groupItens, listaTexto } from '../domain/format';
import type { ChurrascoInput, ListaOk } from '../domain/types';
import { AdSlot } from '../monetization/AdSlot';
import { useMonetization } from '../monetization/MonetizationProvider';
import { nav } from '../store/stores';
import { cta, listaCopy } from './copy';
import { CtaPressable, PressScale } from './kit';
import { ListaRow } from './ListaRow';
import { enterHero, useReduceMotion } from './motion';
import { C } from './theme';

export function ListaResult({ input, lista, onRestart }: { input: ChurrascoInput; lista: ListaOk; onRestart: () => void }) {
  const reduceMotion = useReduceMotion();
  const monetization = useMonetization();
  const [copied, setCopied] = useState(false);
  const people = input.homens + input.mulheres + input.criancas;

  async function copyLista() {
    await Clipboard.setStringAsync(listaTexto(lista));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <>
      <Animated.View entering={reduceMotion ? undefined : enterHero} style={styles.heroCard}>
        <Text style={styles.heroKicker}>{listaCopy.heroKicker}</Text>
        <Text style={styles.hero}>{formatQty(lista.carneKg, 'kg')}</Text>
        <Text style={styles.heroSub}>{listaCopy.ofMeat}</Text>
        <Text style={styles.heroMeta}>{listaCopy.meta(people, input.horas)}</Text>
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
        success={copied}
        haptic="success"
        onPress={copyLista}
        style={[styles.cta, styles.first]}
        accessibilityRole="button"
      >
        <Text style={styles.ctaTxt}>{copied ? cta.copied : cta.copy}</Text>
      </CtaPressable>
      <PressScale haptic="selection" onPress={onRestart} style={styles.ghostLink} accessibilityRole="button">
        <Text style={styles.link}>{cta.startOver}</Text>
      </PressScale>
    </>
  );
}

export const styles = StyleSheet.create({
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
