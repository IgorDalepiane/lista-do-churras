// The app's routes as data. Three tabs and one stack of pushed screens over them; the Android back
// chain is a pure function, so AppShell's single BackHandler only performs what it returns.
import { SLUGS, type ArticleSlug } from '../content/slugs';
import { isSavedId, type SavedId } from '../domain/saved';

export const TABS = ['calculadora', 'churrascos', 'conteudo'] as const;
export type Tab = (typeof TABS)[number];

/** A pushed screen covers the tab bar; the anchored banner stays below it. */
export type Screen =
  | { readonly name: 'saved'; readonly id: SavedId }
  | { readonly name: 'savedEdit'; readonly id: SavedId }
  | { readonly name: 'article'; readonly slug: ArticleSlug }
  | { readonly name: 'privacy' };

export type NavState = { readonly tab: Tab; readonly stack: readonly Screen[] };

export const INITIAL_NAV: NavState = { tab: 'calculadora', stack: [] };

export type NavAction =
  /** Tab bar tap or an article's CTA. Clears the stack. */
  | { type: 'tab'; tab: Tab }
  /** Pushing the screen already on top is a no-op, so a double tap pushes once. */
  | { type: 'push'; screen: Screen }
  | { type: 'pop' }
  /** After a delete: drop every screen that shows that churrasco. */
  | { type: 'forgetSaved'; id: SavedId };

export function reduceNav(nav: NavState, action: NavAction): NavState {
  switch (action.type) {
    case 'tab':
      return nav.tab === action.tab && nav.stack.length === 0 ? nav : { tab: action.tab, stack: [] };
    case 'push': {
      const current = top(nav);
      return current && sameScreen(current, action.screen) ? nav : { ...nav, stack: [...nav.stack, action.screen] };
    }
    case 'pop':
      return nav.stack.length === 0 ? nav : { ...nav, stack: nav.stack.slice(0, -1) };
    case 'forgetSaved': {
      const stack = nav.stack.filter((s) => !('id' in s && s.id === action.id));
      return stack.length === nav.stack.length ? nav : { ...nav, stack };
    }
  }
}

export function top(nav: NavState): Screen | undefined {
  return nav.stack.at(-1);
}

function sameScreen(a: Screen, b: Screen): boolean {
  return screenKey(a) === screenKey(b);
}

export function screenKey(s: Screen): string {
  switch (s.name) {
    case 'saved':
    case 'savedEdit':
      return `${s.name}:${s.id}`;
    case 'article':
      return `${s.name}:${s.slug}`;
    case 'privacy':
      return s.name;
  }
}

export type BackOutcome = 'dismissKeyboard' | 'pop' | 'toCalculadora' | 'wizardStep' | 'exit';

/**
 * Keyboard first, because dismissing it blurs the field and that commits a quantity edit.
 * Then the pushed screen, then the other tab, then the wizard's previous step, then exit.
 */
export function backOutcome(
  nav: NavState,
  facts: { readonly keyboardVisible: boolean; readonly wizardCanStepBack: boolean },
): BackOutcome {
  if (facts.keyboardVisible) return 'dismissKeyboard';
  if (nav.stack.length > 0) return 'pop';
  if (nav.tab !== 'calculadora') return 'toCalculadora';
  if (facts.wizardCanStepBack) return 'wizardStep';
  return 'exit';
}

const NAV_VERSION = 1;

export function serializeNav(nav: NavState): string {
  return JSON.stringify({ v: NAV_VERSION, tab: nav.tab, stack: nav.stack });
}

/** Unknown tabs, screens and slugs are dropped. A saved id that no longer exists is AppShell's to skip. */
export function parseNav(raw: string | null): NavState {
  if (raw === null) return INITIAL_NAV;
  let doc: unknown;
  try {
    doc = JSON.parse(raw);
  } catch {
    return INITIAL_NAV;
  }
  if (!isRecord(doc) || doc.v !== NAV_VERSION) return INITIAL_NAV;
  const tab = TABS.find((t) => t === doc.tab) ?? INITIAL_NAV.tab;
  const stack = Array.isArray(doc.stack) ? doc.stack.flatMap((s) => parseScreen(s) ?? []) : [];
  return { tab, stack };
}

function parseScreen(raw: unknown): Screen | undefined {
  if (!isRecord(raw)) return undefined;
  switch (raw.name) {
    case 'saved':
    case 'savedEdit':
      return isSavedId(raw.id) ? { name: raw.name, id: raw.id } : undefined;
    case 'article': {
      const slug = SLUGS.find((s) => s === raw.slug);
      return slug ? { name: 'article', slug } : undefined;
    }
    case 'privacy':
      return { name: 'privacy' };
    default:
      return undefined;
  }
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}
