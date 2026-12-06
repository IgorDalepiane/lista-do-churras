import { useEffect, useMemo, useRef } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { calcularLista, equalPercents, rebalancePercents } from '../domain/calculate';
import {
  CUT_GROUP_LABEL,
  CUTS,
  CUTS_BY_GROUP,
  HUNGER_LABEL,
  SIDE_IDS,
  SIDES,
  type CutId,
  type SideId,
} from '../domain/catalog';
import { formatQty } from '../domain/format';
import type { Hunger } from '../domain/types';
import {
  canAdvance,
  INITIAL_WIZARD,
  reconcile,
  stepBack,
  stepForward,
  stepsFor,
  toChurrascoInput,
  type WizardAnswers,
} from '../domain/wizard';
import { beforeList } from '../monetization/interstitial';
import { useMonetization } from '../monetization/MonetizationProvider';
import { beer, cta, hours, people as peopleCopy, restartCopy, settingsCopy, split, STEP_NAME, titles } from './copy';
import { ItemIcon, PeopleIcon } from './icons';
import {
  Checkbox,
  Counter,
  CtaPressable,
  Grid,
  GroupLabel,
  PressScale,
  Radio,
  Screen,
  Segmented,
  SelectCard,
} from './kit';
import { ListaResult } from './ListaResult';
import {
  easeOut,
  enterAppear,
  enterStepBack,
  enterStepForward,
  stepMs,
  useReduceMotion,
} from './motion';
import { nav, updateWizard, useWizard } from '../store/stores';
import { C, TILE } from './theme';

const HUNGER_OPTS = (['pouco', 'medio', 'muito'] as Hunger[]).map((id) => ({
  id,
  label: HUNGER_LABEL[id],
}));

const SPLIT_STEP = 5;

const HOUR_PRESETS = [
  { h: 3, tag: 'Almoço' },
  { h: 4, tag: 'Tarde' },
  { h: 6, tag: 'Estica' },
  { h: 8, tag: 'Noite' },
  { h: 12, tag: 'Virada' },
];

export function Wizard() {
  const { answers: a, step } = useWizard();
  const scrollRef = useRef<ScrollView>(null);
  const reduceMotion = useReduceMotion();
  const monetization = useMonetization();

  const peopleCount = a.homens + a.mulheres + a.criancas;
  const adults = a.homens + a.mulheres;

  const steps = stepsFor(a);
  const stepIndex = steps.indexOf(step);
  const progress = (stepIndex + 1) / steps.length;
  const lastIndex = useRef(stepIndex);
  const direction = stepIndex < lastIndex.current ? 'back' : 'forward';
  useEffect(() => {
    lastIndex.current = stepIndex;
  }, [stepIndex]);
  const stepEntering = reduceMotion ? undefined : direction === 'forward' ? enterStepForward : enterStepBack;

  const lista = useMemo(() => calcularLista(toChurrascoInput(a)), [a]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [step]);

  const edit = (patch: Partial<WizardAnswers> | ((a: WizardAnswers) => Partial<WizardAnswers>)) =>
    updateWizard((w) => ({
      ...w,
      answers: reconcile({ ...w.answers, ...(typeof patch === 'function' ? patch(w.answers) : patch) }),
    }));

  function toggleCut(id: CutId) {
    edit((a) => {
      const corteIds = a.corteIds.includes(id) ? a.corteIds.filter((x) => x !== id) : [...a.corteIds, id];
      return { corteIds, percentuais: equalPercents(corteIds) };
    });
  }

  function toggleSide(id: SideId) {
    edit((a) => ({
      acompanhamentoIds: a.acompanhamentoIds.includes(id)
        ? a.acompanhamentoIds.filter((x) => x !== id)
        : [...a.acompanhamentoIds, id],
    }));
  }

  function canContinue(): boolean {
    return step === 'lista' ? lista.ok : canAdvance(step, a);
  }

  function next() {
    if (!canContinue()) return;
    const advance = () => updateWizard(stepForward);
    if (steps[stepIndex + 1] === 'lista') void beforeList(monetization.adsRemoved).then(advance);
    else advance();
  }

  function restart() {
    Alert.alert(restartCopy.title, restartCopy.body, [
      { text: restartCopy.cancel, style: 'cancel' },
      {
        text: restartCopy.confirm,
        style: 'destructive',
        onPress: () => updateWizard(() => INITIAL_WIZARD),
      },
    ]);
  }

  const back = () => updateWizard(stepBack);

  function ctaLabel(): string {
    if (step === 'acompanhamentos' && a.acompanhamentoIds.length === 0) return cta.skipMesa;
    if (steps[stepIndex + 1] === 'lista') return cta.seeLista;
    return cta.continue;
  }

  return (
    <View style={styles.root}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.top}>
          <PressScale
            style={styles.navCircle}
            onPress={back}
            disabled={stepIndex === 0}
            haptic="selection"
            accessibilityRole="button"
            accessibilityLabel="Voltar"
          >
            <Ionicons name="arrow-back" size={22} color={C.ink} style={stepIndex === 0 ? { opacity: 0.25 } : undefined} />
          </PressScale>
          <View style={{ flex: 1 }}>
            <View style={styles.progressTrack}>
              <ProgressFill progress={progress} reduceMotion={reduceMotion} />
            </View>
            <Text style={styles.stepCaption}>
              {stepIndex + 1} de {steps.length} · {STEP_NAME[step]}
            </Text>
          </View>
          <PressScale
            style={styles.navCircle}
            onPress={() => nav({ type: 'push', screen: { name: 'settings' } })}
            haptic="selection"
            accessibilityRole="button"
            accessibilityLabel={settingsCopy.title}
          >
            <Ionicons name="settings-outline" size={22} color={C.ink} />
          </PressScale>
        </View>

        <ScrollView
          ref={scrollRef}
          contentContainerStyle={[styles.scroll, step === 'lista' && styles.scrollLista]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <Animated.View key={`${stepIndex}-${step}`} entering={stepEntering}>
            {step === 'cortes' && (
              <Screen title={titles.cortes}>
                {CUTS_BY_GROUP.map((g) => (
                  <View key={g.grupo} style={styles.cutGroup}>
                    <GroupLabel>{CUT_GROUP_LABEL[g.grupo]}</GroupLabel>
                    <Grid>
                      {g.ids.map((id, i) => (
                        <SelectCard
                          key={id}
                          icon={<ItemIcon id={id} />}
                          label={CUTS[id].nome}
                          tint={TILE[i % TILE.length]}
                          on={a.corteIds.includes(id)}
                          onPress={() => toggleCut(id)}
                        />
                      ))}
                    </Grid>
                  </View>
                ))}
              </Screen>
            )}

            {step === 'acompanhamentos' && (
              <Screen title={titles.acompanhamentos}>
                <Grid>
                  {SIDE_IDS.map((id, i) => (
                    <SelectCard
                      key={id}
                      icon={<ItemIcon id={id} />}
                      label={SIDES[id].nome}
                      tint={TILE[i % TILE.length]}
                      on={a.acompanhamentoIds.includes(id)}
                      onPress={() => toggleSide(id)}
                    />
                  ))}
                </Grid>
              </Screen>
            )}

            {step === 'gente' && (
              <Screen title={titles.gente}>
                <PeopleRow kind="h" label={peopleCopy.homens} value={a.homens} onChange={(n) => edit({ homens: n })} />
                <PeopleRow kind="m" label={peopleCopy.mulheres} value={a.mulheres} onChange={(n) => edit({ mulheres: n })} />
                <PeopleRow kind="c" label={peopleCopy.criancas} value={a.criancas} onChange={(n) => edit({ criancas: n })} />
                <Text style={styles.liveTotal}>{peopleCopy.live(peopleCount)}</Text>
              </Screen>
            )}

            {step === 'fome' && (
              <Screen title={titles.fome}>
                {a.homens > 0 && (
                  <HungerRow label={peopleCopy.homens} value={a.fomeHomem} onChange={(h) => edit({ fomeHomem: h })} />
                )}
                {a.mulheres > 0 && (
                  <HungerRow label={peopleCopy.mulheres} value={a.fomeMulher} onChange={(h) => edit({ fomeMulher: h })} />
                )}
                {a.criancas > 0 && (
                  <HungerRow label={peopleCopy.criancas} value={a.fomeCrianca} onChange={(h) => edit({ fomeCrianca: h })} />
                )}
              </Screen>
            )}

            {step === 'horas' && (
              <Screen title={titles.horas}>
                <View style={styles.presetRow}>
                  {HOUR_PRESETS.map((p) => (
                    <PressScale
                      key={p.h}
                      haptic="selection"
                      onPress={() => edit({ horas: p.h })}
                      style={[styles.preset, a.horas === p.h && styles.presetOn]}
                    >
                      <Text style={[styles.presetH, a.horas === p.h && styles.presetOnTxt]}>{p.h} h</Text>
                      <Text style={[styles.presetTag, a.horas === p.h && styles.presetOnTxt]}>{p.tag}</Text>
                    </PressScale>
                  ))}
                </View>
                <Text style={styles.micro}>{hours.adjust}</Text>
                <Counter value={a.horas} onChange={(n) => edit({ horas: n })} min={1} max={12} />
                {lista.ok ? (
                  <Animated.View entering={reduceMotion ? undefined : enterAppear} style={styles.preview}>
                    <Text style={styles.previewKicker}>{hours.about}</Text>
                    <Text style={styles.previewHero}>
                      {formatQty(lista.carneKg, 'kg')} {hours.ofMeat}
                    </Text>
                  </Animated.View>
                ) : null}
              </Screen>
            )}

            {step === 'bebida' && (
              <Screen title={titles.bebida}>
                <Radio
                  label={beer.yes}
                  on={a.bebidaAlcoolica === true}
                  onPress={() =>
                    edit({
                      bebidaAlcoolica: true,
                      quantosBebem: a.quantosBebem === 0 ? Math.min(peopleCount, Math.max(1, adults)) : a.quantosBebem,
                    })
                  }
                />
                <Radio
                  label={beer.no}
                  on={a.bebidaAlcoolica === false}
                  onPress={() => edit({ bebidaAlcoolica: false })}
                />
                <View style={{ height: 12 }} />
                <GroupLabel>{beer.extra}</GroupLabel>
                <Checkbox
                  label={beer.soda}
                  on={a.incluirRefrigerante}
                  onPress={() => edit((a) => ({ incluirRefrigerante: !a.incluirRefrigerante }))}
                />
                <Checkbox
                  label={beer.juice}
                  on={a.incluirSuco}
                  onPress={() => edit((a) => ({ incluirSuco: !a.incluirSuco }))}
                />
                <Checkbox label={beer.water} on={a.incluirAgua} onPress={() => edit((a) => ({ incluirAgua: !a.incluirAgua }))} />
              </Screen>
            )}

            {step === 'bebem' && (
              <Screen title={titles.bebem}>
                <Counter value={a.quantosBebem} onChange={(n) => edit({ quantosBebem: n })} min={0} max={peopleCount} />
              </Screen>
            )}

            {step === 'partilha' && (
              <Screen title={titles.partilha} sub={lista.ok ? split.total(formatQty(lista.carneKg, 'kg')) : undefined}>
                {a.corteIds.map((id) => {
                  const pct = a.percentuais[id] ?? 0;
                  return (
                    <SplitCard
                      key={id}
                      id={id}
                      pct={pct}
                      kg={lista.ok ? lista.itens.find((i) => i.id === id)?.quantidade : undefined}
                      reduceMotion={reduceMotion}
                      onStep={(delta) => edit({ percentuais: rebalancePercents(a.corteIds, a.percentuais, id, pct + delta) })}
                    />
                  );
                })}
                <PressScale
                  haptic="selection"
                  onPress={() => edit({ percentuais: equalPercents(a.corteIds) })}
                  style={styles.ghostLink}
                >
                  <Text style={styles.link}>{split.reset}</Text>
                </PressScale>
              </Screen>
            )}

            {step === 'lista' && (
              <Screen title={titles.lista}>
                {lista.ok ? (
                  <ListaResult input={toChurrascoInput(a)} lista={lista} onRestart={restart} />
                ) : (
                  <Text style={styles.warn}>{lista.motivo}</Text>
                )}
              </Screen>
            )}
          </Animated.View>
        </ScrollView>

        {step !== 'lista' ? (
          <View style={styles.footer}>
            <CtaPressable enabled={canContinue()} haptic="selection" onPress={next} style={styles.cta}>
              <Text style={styles.ctaTxt}>{ctaLabel()}</Text>
            </CtaPressable>
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </View>
  );
}

function ProgressFill({ progress, reduceMotion }: { progress: number; reduceMotion: boolean }) {
  const p = useSharedValue(progress);

  useEffect(() => {
    p.value = reduceMotion ? progress : withTiming(progress, { duration: stepMs, easing: easeOut });
  }, [p, progress, reduceMotion]);

  const style = useAnimatedStyle(() => ({
    width: `${p.value * 100}%`,
  }));

  return <Animated.View style={[styles.progressFill, style]} />;
}

function SplitCard({
  id,
  pct,
  kg,
  reduceMotion,
  onStep,
}: {
  id: CutId;
  pct: number;
  kg: number | undefined;
  reduceMotion: boolean;
  onStep: (delta: number) => void;
}) {
  const nome = CUTS[id].nome;
  const share = useSharedValue(pct);

  useEffect(() => {
    share.value = reduceMotion ? pct : withTiming(pct, { duration: stepMs, easing: easeOut });
  }, [share, pct, reduceMotion]);

  const fill = useAnimatedStyle(() => ({ width: `${Math.min(100, Math.max(0, share.value))}%` }));

  return (
    <View style={styles.splitCard}>
      <View style={styles.splitHead}>
        <View style={styles.splitIcon}>
          <ItemIcon id={id} size={22} />
        </View>
        <Text style={styles.splitName} numberOfLines={2}>
          {nome}
        </Text>
        {kg != null ? <Text style={styles.splitKg}>{formatQty(kg, 'kg')}</Text> : null}
      </View>
      <View style={styles.splitControls}>
        <View style={styles.splitTrack}>
          <Animated.View style={[styles.splitFill, fill]} />
        </View>
        <PressScale
          haptic="light"
          style={styles.stepBtn}
          hitSlop={4}
          onPress={() => onStep(-SPLIT_STEP)}
          accessibilityRole="button"
          accessibilityLabel={split.less(nome)}
        >
          <Text style={styles.stepBtnTxt}>−</Text>
        </PressScale>
        <Text style={styles.splitPct}>{Math.round(pct)}%</Text>
        <PressScale
          haptic="light"
          style={styles.stepBtn}
          hitSlop={4}
          onPress={() => onStep(SPLIT_STEP)}
          accessibilityRole="button"
          accessibilityLabel={split.more(nome)}
        >
          <Text style={styles.stepBtnTxt}>+</Text>
        </PressScale>
      </View>
    </View>
  );
}

function PeopleRow({
  kind,
  label,
  value,
  onChange,
}: {
  kind: 'h' | 'm' | 'c';
  label: string;
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <View style={styles.peopleCard}>
      <View style={styles.peopleHead}>
        <View style={styles.peopleIcon}>
          <PeopleIcon kind={kind} size={22} />
        </View>
        <Text style={styles.peopleLabel}>{label}</Text>
      </View>
      <Counter value={value} onChange={onChange} min={0} />
    </View>
  );
}

function HungerRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: Hunger;
  onChange: (h: Hunger) => void;
}) {
  return (
    <View style={styles.hungerCard}>
      <Text style={styles.peopleLabel}>{label}</Text>
      <Segmented options={HUNGER_OPTS} value={value} onChange={(id) => onChange(id as Hunger)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  cutGroup: { marginBottom: 8 },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
  },
  navCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: C.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTrack: { height: 6, borderRadius: 99, backgroundColor: C.line, overflow: 'hidden' },
  progressFill: { height: 6, backgroundColor: C.accent, borderRadius: 99 },
  stepCaption: { color: C.muted, fontSize: 12, marginTop: 6, fontWeight: '600' },
  scroll: { paddingHorizontal: 20, paddingBottom: 28 },
  scrollLista: { paddingBottom: 8 },
  liveTotal: {
    marginTop: 8,
    textAlign: 'center',
    color: C.accent,
    fontWeight: '800',
    fontSize: 16,
  },
  peopleCard: {
    backgroundColor: C.card,
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    gap: 10,
  },
  peopleHead: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  peopleIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: C.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  peopleLabel: { color: C.ink, fontWeight: '700', fontSize: 16 },
  hungerCard: {
    backgroundColor: C.card,
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    gap: 10,
  },
  presetRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  preset: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    backgroundColor: C.card,
    minWidth: 72,
    alignItems: 'center',
  },
  presetOn: { backgroundColor: C.ink },
  presetH: { color: C.ink, fontWeight: '800', fontSize: 16 },
  presetTag: { color: C.muted, fontSize: 11, marginTop: 2, fontWeight: '600' },
  presetOnTxt: { color: C.card },
  micro: { color: C.muted, marginBottom: 12, textAlign: 'center' },
  preview: {
    marginTop: 24,
    backgroundColor: C.accentSoft,
    borderRadius: 20,
    padding: 16,
    alignItems: 'center',
  },
  previewKicker: { color: C.accent, fontWeight: '700', fontSize: 12, letterSpacing: 0.6 },
  previewHero: { color: C.ink, fontSize: 22, fontWeight: '800', marginTop: 4 },
  splitCard: {
    backgroundColor: C.card,
    borderRadius: 20,
    paddingTop: 14,
    paddingBottom: 12,
    paddingHorizontal: 16,
    marginBottom: 12,
    gap: 10,
  },
  splitHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  splitIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: C.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  splitName: { flex: 1, color: C.ink, fontWeight: '700', fontSize: 16 },
  splitKg: { color: C.ink, fontWeight: '800', fontSize: 16 },
  splitControls: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  splitTrack: { flex: 1, height: 8, borderRadius: 99, backgroundColor: C.line, overflow: 'hidden', marginRight: 6 },
  splitFill: { height: 8, borderRadius: 99, backgroundColor: C.accent },
  splitPct: { width: 48, textAlign: 'center', fontWeight: '800', fontSize: 17, color: C.ink },
  stepBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: C.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnTxt: { color: C.card, fontSize: 20, fontWeight: '600' },
  ghostLink: { paddingVertical: 12 },
  link: { color: C.accent, fontWeight: '700', textAlign: 'center' },
  warn: { color: C.accent, fontSize: 16 },
  footer: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 8 },
  cta: {
    backgroundColor: C.ink,
    borderRadius: 999,
    paddingVertical: 16,
    alignItems: 'center',
  },
  ctaTxt: { color: C.card, fontWeight: '800', fontSize: 16 },
});
