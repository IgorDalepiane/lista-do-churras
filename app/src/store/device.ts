import { File, Paths } from 'expo-file-system';
import * as SecureStore from 'expo-secure-store';
import type { StorageKey } from '../privacy/storage';

export type DeviceSlot<S> = { load(): S; save(state: S): void };

type FileKey = 'saved_churrascos';

export type KvCodec<S> = { parse(raw: string | null): S; serialize(state: S): string };

/** A small value in SecureStore (keystore-encrypted). Loads synchronously because the first render needs it. */
export function kvSlot<S>(key: Exclude<StorageKey, FileKey>, codec: KvCodec<S>): DeviceSlot<S> {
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

export type FileCodec<S> = {
  parse(raw: string | null): { kind: 'ok'; state: S } | { kind: 'missing' } | { kind: 'unreadable' };
  serialize(state: S): string;
  empty: S;
};

/**
 * A JSON document in the app's documents folder, for data that grows past what SecureStore
 * should hold. A write goes to a temp file that is then moved over the old one, so a crash leaves
 * either the old document or the new one. A document that cannot be read is never overwritten:
 * an unreadable one is moved aside first, and a failed read blocks writes for the session.
 */
export function fileSlot<S>(key: FileKey, codec: FileCodec<S>): DeviceSlot<S> {
  const doc = () => new File(Paths.document, `${key}.json`);
  let writable = true;
  return {
    load() {
      try {
        const file = doc();
        const parsed = codec.parse(file.exists ? file.textSync() : null);
        if (parsed.kind === 'ok') return parsed.state;
        if (parsed.kind === 'unreadable') file.moveSync(new File(Paths.document, `${key}.unreadable-${Date.now()}.json`));
      } catch {
        writable = false;
      }
      return codec.empty;
    },
    save(state) {
      if (!writable) return;
      try {
        const tmp = new File(Paths.document, `${key}.json.tmp`);
        tmp.write(codec.serialize(state));
        tmp.moveSync(doc(), { overwrite: true });
      } catch {}
    },
  };
}
