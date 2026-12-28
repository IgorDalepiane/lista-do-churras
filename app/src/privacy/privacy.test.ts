import assert from 'node:assert/strict';
import { test } from 'node:test';
import { privacy } from '../ui/copy';
import { STORAGE } from './storage';

test('a política lista tudo o que o app guarda no aparelho', () => {
  const policy = privacy.sections.map((s) => s.body).join('\n');
  for (const [key, phrase] of Object.entries(STORAGE)) {
    assert.ok(policy.includes(phrase), `the policy does not name "${key}"`);
  }
});
