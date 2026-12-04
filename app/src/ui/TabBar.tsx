import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { TABS, type Tab } from '../nav/nav';
import { nav } from '../store/stores';
import { tabsCopy } from './copy';
import { PressScale } from './kit';
import { C } from './theme';

const ICON: Record<Tab, ComponentProps<typeof Ionicons>['name']> = {
  calculadora: 'calculator-outline',
  churrascos: 'bookmark-outline',
  conteudo: 'book-outline',
};

export function TabBar({ active }: { active: Tab }) {
  return (
    <View style={styles.bar} accessibilityRole="tablist">
      {TABS.map((tab) => {
        const on = tab === active;
        return (
          <PressScale
            key={tab}
            style={styles.tab}
            haptic="selection"
            onPress={() => nav({ type: 'tab', tab })}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={tabsCopy[tab]}
          >
            <Ionicons name={ICON[tab]} size={22} color={on ? C.accent : C.muted} />
            <Text style={[styles.label, on && styles.labelOn]}>{tabsCopy[tab]}</Text>
          </PressScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', backgroundColor: C.card, borderTopWidth: 1, borderTopColor: C.line },
  tab: { flex: 1, alignItems: 'center', paddingTop: 8, paddingBottom: 6, gap: 2, minHeight: 52 },
  label: { fontSize: 12, fontWeight: '700', color: C.muted },
  labelOn: { color: C.accent },
});
