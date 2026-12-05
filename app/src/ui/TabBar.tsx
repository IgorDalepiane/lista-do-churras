import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, type ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { TABS, type Tab } from '../nav/nav';
import { nav } from '../store/stores';
import { tabsCopy } from './copy';
import { PressScale } from './kit';
import { easeOut, stepMs, useReduceMotion } from './motion';
import { C } from './theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

const TAB_META: Record<Tab, { label: string; icon: IconName; iconActive: IconName }> = {
  calculadora: { label: tabsCopy.calculadora, icon: 'calculator-outline', iconActive: 'calculator' },
  churrascos: { label: tabsCopy.churrascos, icon: 'bookmark-outline', iconActive: 'bookmark' },
  conteudo: { label: tabsCopy.conteudo, icon: 'book-outline', iconActive: 'book' },
};

const BAR_PAD = 6;
const IDLE = '#B5ACA2';

export function TabBar({ active }: { active: Tab }) {
  const reduceMotion = useReduceMotion();
  const index = TABS.indexOf(active);
  const slot = useSharedValue(index);
  const tabWidth = useSharedValue(0);
  const target = useRef(index);

  const slideTo = (i: number) => {
    target.current = i;
    slot.value = reduceMotion ? i : withTiming(i, { duration: stepMs, easing: easeOut });
  };

  // A tap starts the slide before React mounts the new tab; tab changes from elsewhere (back button, links) catch up here.
  useEffect(() => {
    if (target.current !== index) slideTo(index);
  }, [index]);

  const pillStyle = useAnimatedStyle(() => ({
    width: tabWidth.value,
    transform: [{ translateX: slot.value * tabWidth.value }],
  }));

  return (
    <View style={styles.dock}>
      <View
        style={styles.bar}
        accessibilityRole="tablist"
        onLayout={(e) => {
          tabWidth.value = (e.nativeEvent.layout.width - 2 * BAR_PAD) / TABS.length;
        }}
      >
        <Animated.View style={[styles.pill, pillStyle]} />
        {TABS.map((tab, i) => (
          <TabButton
            key={tab}
            tab={tab}
            index={i}
            slot={slot}
            on={tab === active}
            onPress={() => {
              slideTo(i);
              nav({ type: 'tab', tab });
            }}
          />
        ))}
      </View>
    </View>
  );
}

function focusOf(slot: number, index: number): number {
  'worklet';
  return Math.max(0, 1 - Math.abs(slot - index));
}

function TabButton({
  tab,
  index,
  slot,
  on,
  onPress,
}: {
  tab: Tab;
  index: number;
  slot: SharedValue<number>;
  on: boolean;
  onPress: () => void;
}) {
  const meta = TAB_META[tab];
  const activeIcon = useAnimatedStyle(() => ({ opacity: focusOf(slot.value, index) }));
  const idleIcon = useAnimatedStyle(() => ({ opacity: 1 - focusOf(slot.value, index) }));
  const label = useAnimatedStyle(() => ({ color: interpolateColor(focusOf(slot.value, index), [0, 1], [IDLE, C.ink]) }));

  return (
    <PressScale
      style={styles.tab}
      haptic="selection"
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: on }}
      accessibilityLabel={meta.label}
    >
      <View style={styles.icon}>
        <Animated.View style={[styles.iconLayer, idleIcon]}>
          <Ionicons name={meta.icon} size={22} color={IDLE} />
        </Animated.View>
        <Animated.View style={[styles.iconLayer, activeIcon]}>
          <Ionicons name={meta.iconActive} size={22} color={C.accent} />
        </Animated.View>
      </View>
      <Animated.Text style={[styles.label, label]} numberOfLines={1}>
        {meta.label}
      </Animated.Text>
    </PressScale>
  );
}

const styles = StyleSheet.create({
  dock: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 10, backgroundColor: C.bg },
  bar: {
    flexDirection: 'row',
    padding: BAR_PAD,
    borderRadius: 30,
    backgroundColor: C.ink,
    elevation: 10,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
  },
  pill: {
    position: 'absolute',
    top: BAR_PAD,
    bottom: BAR_PAD,
    left: BAR_PAD,
    borderRadius: 24,
    backgroundColor: C.bg,
  },
  tab: { flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center', gap: 2, paddingHorizontal: 4 },
  icon: { width: 22, height: 22 },
  iconLayer: { position: 'absolute', top: 0, left: 0 },
  label: { fontSize: 12, fontWeight: '700' },
});
