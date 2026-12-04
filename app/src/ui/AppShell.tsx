// The root under MonetizationProvider: tab content or the top pushed screen, one anchored banner
// for every screen, and the tab bar. The only BackHandler in the app; the chain is backOutcome.
import { useEffect } from 'react';
import { BackHandler, Keyboard, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { stepBack } from '../domain/wizard';
import { AnchoredBanner } from '../monetization/AnchoredBanner';
import { findSaved, type SavedState } from '../domain/saved';
import { backOutcome, screenKey, type Screen, type Tab } from '../nav/nav';
import { nav, readNav, readWizard, updateWizard, useNav, useSaved } from '../store/stores';
import { ArticleScreen } from './ArticleScreen';
import { ContentHome } from './ContentHome';
import { enterStepForward, useReduceMotion } from './motion';
import { PrivacyPolicy } from './PrivacyPolicy';
import { SavedDetail } from './SavedDetail';
import { SavedEdit } from './SavedEdit';
import { SavedList } from './SavedList';
import { TabBar } from './TabBar';
import { C } from './theme';
import { Wizard } from './Wizard';

function onBack(): boolean {
  const w = readWizard();
  switch (backOutcome(readNav(), { keyboardVisible: Keyboard.isVisible(), wizardCanStepBack: stepBack(w) !== w })) {
    case 'dismissKeyboard':
      Keyboard.dismiss();
      return true;
    case 'pop':
      nav({ type: 'pop' });
      return true;
    case 'toCalculadora':
      nav({ type: 'tab', tab: 'calculadora' });
      return true;
    case 'wizardStep':
      updateWizard(stepBack);
      return true;
    case 'exit':
      return false;
  }
}

export function AppShell() {
  const navState = useNav();
  const savedState = useSaved();
  const reduceMotion = useReduceMotion();
  const missing = navState.stack.flatMap((s) => ('id' in s && !findSaved(savedState, s.id) ? [s.id] : []));
  const screen = resolveTop(navState.stack, savedState);

  useEffect(() => {
    for (const id of missing) nav({ type: 'forgetSaved', id });
  }, [missing.join()]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', onBack);
    return () => sub.remove();
  }, []);

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <View style={styles.content}>
        {screen ? (
          <Animated.View key={screenKey(screen)} style={styles.content} entering={reduceMotion ? undefined : enterStepForward}>
            <ScreenView screen={screen} />
          </Animated.View>
        ) : (
          <TabView tab={navState.tab} />
        )}
      </View>
      <AnchoredBanner />
      {screen ? null : <TabBar active={navState.tab} />}
    </SafeAreaView>
  );
}

/** The top screen, skipping any that shows a churrasco no longer saved (a restored nav state). */
export function resolveTop(stack: readonly Screen[], saved: SavedState): Screen | undefined {
  return stack.findLast((s) => !('id' in s) || findSaved(saved, s.id) !== undefined);
}

function TabView({ tab }: { tab: Tab }) {
  switch (tab) {
    case 'calculadora':
      return <Wizard />;
    case 'churrascos':
      return <SavedList />;
    case 'conteudo':
      return <ContentHome />;
  }
}

function ScreenView({ screen }: { screen: Screen }) {
  switch (screen.name) {
    case 'saved':
      return <SavedDetail screen={screen} />;
    case 'savedEdit':
      return <SavedEdit screen={screen} />;
    case 'article':
      return <ArticleScreen screen={screen} />;
    case 'privacy':
      return <PrivacyPolicy onBack={() => nav({ type: 'pop' })} />;
  }
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  content: { flex: 1 },
});
