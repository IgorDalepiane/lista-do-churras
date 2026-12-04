import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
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

test('domain, content and privacy stay runnable outside React Native', () => {
  const pure = sources(SRC).filter((s) => /^(domain|content|privacy)\//.test(s.file));
  const offenders = pure.filter((s) => imports(s.text).some((m) => m === 'react-native' || m.startsWith('expo')));
  assert.deepEqual(
    offenders.map((s) => s.file),
    [],
    'src/domain, src/content and src/privacy run under bun (scripts/build-seo.ts) and on the web policy page; move native code to src/ui or src/store',
  );
});

test('only the app shell listens to the Android back button', () => {
  const offenders = sources(SRC).filter((s) => s.file !== join('ui', 'AppShell.tsx') && s.text.includes('BackHandler.addEventListener'));
  assert.deepEqual(offenders.map((s) => s.file), [], 'add a case to backOutcome in src/nav/nav.ts instead of a new BackHandler');
});
