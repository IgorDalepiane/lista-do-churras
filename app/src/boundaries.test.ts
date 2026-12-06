import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { test } from 'node:test';

const SRC = __dirname;

function sources(dir: string): { file: string; text: string }[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const path = join(dir, e.name);
    if (e.isDirectory()) return sources(path);
    if (!/\.tsx?$/.test(e.name) || /\.test\.tsx?$/.test(e.name)) return [];
    return [{ file: relative(SRC, path), text: readFileSync(path, 'utf8') }];
  });
}

const imports = (text: string): string[] => [...text.matchAll(/from '([^']+)'/g)].map((m) => m[1]);

test('only src/store/device.ts touches device storage', () => {
  const offenders = sources(SRC).filter(
    (s) => s.file !== join('store', 'device.ts') && imports(s.text).some((m) => m === 'expo-secure-store' || m === 'expo-file-system'),
  );
  assert.deepEqual(
    offenders.map((s) => s.file),
    [],
    'persist through kvSlot/fileSlot in src/store/device.ts and add the key to src/privacy/storage.ts STORAGE',
  );
});

const runtimeImports = (text: string): string[] =>
  [...text.matchAll(/^import (?!type )[^;]*?from '([^']+)'/gms)].map((m) => m[1]);

test('domain, content and privacy stay runnable outside React Native, counting what they import', () => {
  const all = new Map(sources(SRC).map((s) => [s.file, s.text]));
  const resolve = (from: string, spec: string) =>
    ['.ts', '.tsx', '/index.ts'].map((ext) => join(dirname(from), spec) + ext).find((f) => all.has(f));
  const reachesNative = (file: string, seen = new Set<string>()): boolean => {
    if (seen.has(file)) return false;
    seen.add(file);
    return runtimeImports(all.get(file) ?? '').some((m) => {
      if (!m.startsWith('.')) return m === 'react-native' || m.startsWith('expo');
      const dep = resolve(file, m);
      return dep !== undefined && reachesNative(dep, seen);
    });
  };
  const offenders = [...all.keys()].filter((f) => /^(domain|content|privacy)\//.test(f) && reachesNative(f));
  assert.deepEqual(
    offenders,
    [],
    'src/domain, src/content and src/privacy run under bun (scripts/build-seo.ts) and on the web policy page; move native code to src/ui or src/store',
  );
});

test('only the app shell listens to the Android back button', () => {
  const offenders = sources(SRC).filter((s) => s.file !== join('ui', 'AppShell.tsx') && s.text.includes('BackHandler.addEventListener'));
  assert.deepEqual(offenders.map((s) => s.file), [], 'add a case to backOutcome in src/nav/nav.ts instead of a new BackHandler');
});
