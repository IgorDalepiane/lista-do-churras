import { Ionicons } from '@expo/vector-icons';
import * as Updates from 'expo-updates';
import { DevSettings, ScrollView, StyleSheet, Text, View } from 'react-native';
import { openStoreListing } from '../review/askReview';
import { nav } from '../store/stores';
import { settingsCopy } from './copy';
import { GroupLabel, PressScale, ScreenHeader, styles as kit } from './kit';
import { VISION_COLORS, VISIONS, type Vision } from './palette';
import { C, saveVision, VISION_AT_LAUNCH } from './theme';

async function switchVision(v: Vision): Promise<void> {
  if (v === VISION_AT_LAUNCH) return;
  await saveVision(v);
  try {
    if (__DEV__) DevSettings.reload();
    else await Updates.reloadAsync();
  } catch {}
}

export function Settings({ onBack }: { onBack: () => void }) {
  return (
    <View style={styles.root}>
      <ScreenHeader title={settingsCopy.title} onBack={onBack} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View>
          <GroupLabel>{settingsCopy.colors}</GroupLabel>
          <View style={styles.card} accessibilityRole="radiogroup">
            {VISIONS.map((v) => (
              <VisionRow key={v} vision={v} />
            ))}
          </View>
          <Text style={styles.note}>{settingsCopy.reloadNote}</Text>
        </View>
        <View style={styles.card}>
          <Row icon="star-outline" label={settingsCopy.rate} onPress={() => void openStoreListing()} />
          <Row icon="lock-closed-outline" label={settingsCopy.privacy} onPress={() => nav({ type: 'push', screen: { name: 'privacy' } })} />
        </View>
      </ScrollView>
    </View>
  );
}

function VisionRow({ vision }: { vision: Vision }) {
  const selected = vision === VISION_AT_LAUNCH;
  const { label, hint } = settingsCopy.visions[vision];
  const { accent, ok } = VISION_COLORS[vision];
  return (
    <PressScale
      haptic="selection"
      onPress={() => void switchVision(vision)}
      style={styles.row}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={`${label}. ${hint}`}
    >
      <View style={styles.swatches}>
        <View style={[styles.swatch, { backgroundColor: accent }]} />
        <View style={[styles.swatch, { backgroundColor: ok }]} />
      </View>
      <View style={styles.rowBody}>
        <Text style={styles.rowTxt}>{label}</Text>
        <Text style={styles.hint}>{hint}</Text>
      </View>
      <View style={[kit.dot, selected && kit.dotOn]}>{selected ? <View style={kit.dotCore} /> : null}</View>
    </PressScale>
  );
}

function Row({ icon, label, onPress }: { icon: 'lock-closed-outline' | 'star-outline'; label: string; onPress: () => void }) {
  return (
    <PressScale haptic="selection" onPress={onPress} style={styles.row} accessibilityRole="button">
      <Ionicons name={icon} size={20} color={C.ink} />
      <Text style={[styles.rowTxt, styles.rowBody]}>{label}</Text>
      <Ionicons name="chevron-forward" size={18} color={C.muted} />
    </PressScale>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  scroll: { paddingHorizontal: 20, paddingBottom: 32, gap: 12 },
  card: { backgroundColor: C.card, borderRadius: 20, paddingVertical: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, paddingHorizontal: 16 },
  rowBody: { flex: 1 },
  rowTxt: { color: C.ink, fontWeight: '700', fontSize: 16 },
  hint: { color: C.muted, fontSize: 14, marginTop: 2 },
  swatches: { flexDirection: 'row', gap: 4 },
  swatch: { width: 14, height: 14, borderRadius: 7 },
  note: { color: C.muted, fontSize: 13, marginTop: 8, marginHorizontal: 4 },
});
