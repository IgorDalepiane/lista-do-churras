import * as SecureStore from 'expo-secure-store';
import type { StorageKey } from '../privacy/storage';

export type DeviceSlot<S> = { load(): S; save(state: S): void };

export type KvCodec<S> = { parse(raw: string | null): S; serialize(state: S): string };

/** A small value in SecureStore. Loads synchronously because the first render needs it. */
export function kvSlot<S>(key: StorageKey, codec: KvCodec<S>): DeviceSlot<S> {
  return {
    load() {
      // getItem throws on web and on keystore errors; both mean "nothing saved".
      try {
        return codec.parse(SecureStore.getItem(key));
      } catch {
        return codec.parse(null);
      }
    },
    save(state) {
      SecureStore.setItemAsync(key, codec.serialize(state)).catch(() => {});
    },
  };
}
