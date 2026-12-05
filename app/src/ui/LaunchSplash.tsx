import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { Image, StyleSheet, Text } from 'react-native';
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { systemIsDark } from '../../modules/system-theme';
import splash from '../../assets/brand/splash.json';
import { C } from './theme';

void SplashScreen.preventAutoHideAsync();
// The overlay below already shows the same frame, so the native view can go at once.
SplashScreen.setOptions({ duration: 0 });

const LAYERS = {
  embers: require('../../assets/splash/embers.png'),
  tongues: require('../../assets/splash/tongues.png'),
  check: require('../../assets/splash/check.png'),
};

const S = splash.markDp;
const INK = { light: C.ink, dark: splash.background.light } as const;

// Milliseconds from the moment the native splash hides.
const HOLD = 80;
const CHECK_AT = 300;
const WORD_AT = 420;
const EXIT_AT = 950;
const EXIT_MS = 380;
const REDUCED_EXIT_AT = 150;
const REDUCED_EXIT_MS = 200;
const LOAD_TIMEOUT_MS = 1500;

const easeOut = Easing.out(Easing.cubic);
const easeInOut = Easing.inOut(Easing.cubic);
const t = (to: number, duration: number, easing = easeInOut) => withTiming(to, { duration, easing });

type Scheme = keyof typeof splash.background;

/**
 * Twin of the native splash: its first frame repeats the native one, then the flame flares, the check is drawn and
 * the name rises before the overlay fades into the app. Renders nothing once it has played.
 */
export function LaunchSplash() {
  const [scheme] = useState<Scheme>(() => (systemIsDark() ? 'dark' : 'light'));
  const [phase, setPhase] = useState<'loading' | 'playing' | 'exiting' | 'done'>('loading');
  const loaded = useRef(0);
  const reduceMotion = useReducedMotion();

  const opacity = useSharedValue(1);
  const markScale = useSharedValue(1);
  const flare = useSharedValue(0);
  const emberPulse = useSharedValue(1);
  const checkWidth = useSharedValue(0);
  const word = useSharedValue(0);

  const onImage = () => {
    loaded.current += 1;
    if (loaded.current === Object.keys(LAYERS).length) setPhase('playing');
  };

  // An image that never reports load or error must not leave the app stuck behind the splash.
  useEffect(() => {
    const fallback = setTimeout(() => setPhase((p) => (p === 'loading' ? 'playing' : p)), LOAD_TIMEOUT_MS);
    return () => clearTimeout(fallback);
  }, []);

  useEffect(() => {
    if (phase !== 'playing') return;
    SplashScreen.hide();
    const exitAt = reduceMotion ? REDUCED_EXIT_AT : EXIT_AT;
    const exitMs = reduceMotion ? REDUCED_EXIT_MS : EXIT_MS;
    const finish = () => setPhase('done');
    // Reanimated jumps animations to their end under reduced motion; the exit stays a short fade instead of a cut.
    opacity.value = withDelay(
      exitAt,
      withTiming(0, { duration: exitMs, easing: easeInOut, reduceMotion: ReduceMotion.Never }, (finished) => {
        if (finished) scheduleOnRN(finish);
      }),
      ReduceMotion.Never,
    );
    const exiting = setTimeout(() => setPhase('exiting'), exitAt);
    if (reduceMotion) return () => clearTimeout(exiting);

    flare.value = withDelay(HOLD, withSequence(t(-0.06, 120), t(0.1, 220, easeOut), t(-0.02, 160), t(0, 160)));
    emberPulse.value = withDelay(HOLD, withSequence(t(1.03, 200, easeOut), t(1, 260)));
    checkWidth.value = withDelay(CHECK_AT, t(S, 300, easeOut));
    word.value = withDelay(WORD_AT, t(1, 360, easeOut));
    markScale.value = withDelay(EXIT_AT, t(1.12, EXIT_MS));
    return () => clearTimeout(exiting);
  }, [phase === 'playing']);

  const rootStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const markStyle = useAnimatedStyle(() => ({ transform: [{ scale: markScale.value }] }));
  const tonguesStyle = useAnimatedStyle(() => ({
    transform: [{ scaleY: 1 + flare.value }, { scaleX: 1 - flare.value * 0.4 }],
  }));
  const embersStyle = useAnimatedStyle(() => ({ transform: [{ scale: emberPulse.value }] }));
  const checkStyle = useAnimatedStyle(() => ({ width: checkWidth.value }));
  const wordStyle = useAnimatedStyle(() => ({
    opacity: word.value,
    transform: [{ translateY: (1 - word.value) * 14 }],
  }));

  if (phase === 'done') return null;

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, styles.root, { backgroundColor: splash.background[scheme] }, rootStyle]}
      pointerEvents={phase === 'exiting' ? 'none' : 'auto'}
      accessible
      accessibilityLabel="Lista do Churras"
    >
      {scheme === 'dark' && phase !== 'exiting' ? <StatusBar style="light" /> : null}
      <Animated.View style={[styles.mark, markStyle]}>
        <Animated.View style={[styles.layer, styles.embersOrigin, embersStyle]}>
          <Image source={LAYERS.embers} style={styles.layer} fadeDuration={0} onLoad={onImage} onError={onImage} />
        </Animated.View>
        <Animated.View style={[styles.layer, styles.tonguesOrigin, tonguesStyle]}>
          <Image source={LAYERS.tongues} style={styles.layer} fadeDuration={0} onLoad={onImage} onError={onImage} />
        </Animated.View>
        <Animated.View style={[styles.wipe, checkStyle]}>
          <Image
            source={LAYERS.check}
            style={[styles.layer, { tintColor: INK[scheme] }]}
            fadeDuration={0}
            onLoad={onImage}
            onError={onImage}
          />
        </Animated.View>
      </Animated.View>
      <Animated.View style={[styles.word, wordStyle]}>
        <Text style={[styles.wordText, { color: INK[scheme] }]}>
          Lista do <Text style={styles.wordAccent}>Churras</Text>
        </Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: 'center', justifyContent: 'center', zIndex: 1000, elevation: 1000 },
  mark: { width: S, height: S },
  layer: { position: 'absolute', left: 0, top: 0, width: S, height: S },
  // Pivots at the base of each layer on the 66-unit mark canvas: the flame floor and the check's inner corner.
  embersOrigin: { transformOrigin: ['50%', '98%', 0] },
  tonguesOrigin: { transformOrigin: ['50%', '77%', 0] },
  wipe: { position: 'absolute', left: 0, top: 0, height: S, overflow: 'hidden' },
  word: { position: 'absolute', top: '50%', left: 0, right: 0, marginTop: S / 2 + 28, alignItems: 'center' },
  wordText: { fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  wordAccent: { color: C.accent },
});
