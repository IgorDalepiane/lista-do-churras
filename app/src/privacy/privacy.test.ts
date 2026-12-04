import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { privacy } from '../ui/copy';
import { ADS, ADS_FIXED } from './ads';
import { STORAGE } from './storage';

const policy = [privacy.intro, ...privacy.sections.map((s) => s.body)].join('\n');

test('a política lista tudo o que o app guarda no aparelho', () => {
  for (const [key, sentence] of Object.entries(STORAGE)) {
    assert.ok(policy.includes(sentence), `privacy policy misses the storage sentence for "${key}"`);
  }
});

test('a política lista todo formato de anúncio', () => {
  for (const [format, sentence] of Object.entries(ADS)) {
    assert.ok(policy.includes(sentence), `privacy policy misses the ad sentence for "${format}"`);
  }
  for (const sentence of ADS_FIXED) assert.ok(policy.includes(sentence), sentence);
});

test('cada módulo de anúncio declara um formato que a política descreve, e vice-versa', () => {
  const dir = join(__dirname, '..', 'monetization');
  const declared = readdirSync(dir)
    .filter((f) => /\.tsx?$/.test(f) && !f.endsWith('.test.ts'))
    .flatMap((f) => [...readFileSync(join(dir, f), 'utf8').matchAll(/export const FORMAT: AdFormat = '(\w+)'/g)].map((m) => m[1]))
    .sort();
  assert.deepEqual(declared, Object.keys(ADS).sort(), 'every ad module exports FORMAT, and src/privacy/ads.ts ADS has one sentence per format');
});
