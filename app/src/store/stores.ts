// The persisted app states and their only writers. Screens read through the hooks and change
// state only through the exported functions. A module store (not context) so the shell's back
// handler can read the wizard outside render.
import { useSyncExternalStore } from 'react';
import { EMPTY_SAVED, parseSavedFile, reduceSaved, serializeSavedFile, type SavedAction, type SavedState } from '../domain/saved';
import { parseSavedWizard, serializeWizard, type WizardState } from '../domain/wizard';
import { parseNav, reduceNav, serializeNav, type NavAction, type NavState } from '../nav/nav';
import { fileSlot, kvSlot, type DeviceSlot } from './device';

type Store<S> = {
  get(): S;
  /** A function that returns the same reference writes and re-renders nothing. */
  update(fn: (s: S) => S): void;
  subscribe(listener: () => void): () => void;
};

function persisted<S>(slot: DeviceSlot<S>): Store<S> {
  let state: { value: S } | null = null;
  const listeners = new Set<() => void>();
  const get = () => (state ??= { value: slot.load() }).value;
  return {
    get,
    update(fn) {
      const prev = get();
      const next = fn(prev);
      if (next === prev) return;
      state = { value: next };
      slot.save(next);
      listeners.forEach((l) => l());
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

function useStore<S>(store: Store<S>): S {
  return useSyncExternalStore(store.subscribe, store.get);
}

const wizardStore = persisted(kvSlot('wizard_progress', { parse: parseSavedWizard, serialize: serializeWizard }));
const navStore = persisted(kvSlot('nav_state', { parse: parseNav, serialize: serializeNav }));
const savedStore = persisted(
  fileSlot('saved_churrascos', { parse: parseSavedFile, serialize: serializeSavedFile, empty: EMPTY_SAVED }),
);

export const useWizard = (): WizardState => useStore(wizardStore);
export const useNav = (): NavState => useStore(navStore);
export const useSaved = (): SavedState => useStore(savedStore);

export function updateWizard(fn: (w: WizardState) => WizardState): void {
  wizardStore.update(fn);
}

export function nav(action: NavAction): void {
  navStore.update((s) => reduceNav(s, action));
}

/** Deleting also drops that churrasco's screens, so back never lands on a deleted list. */
export function saved(action: SavedAction): void {
  savedStore.update((s) => reduceSaved(s, action));
  if (action.type === 'remove') nav({ type: 'forgetSaved', id: action.id });
}

/** For the back handler, which runs outside render. */
export const readWizard = (): WizardState => wizardStore.get();
export const readNav = (): NavState => navStore.get();
