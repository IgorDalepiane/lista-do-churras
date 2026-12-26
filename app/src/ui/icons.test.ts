import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { ITEM_IDS } from '../domain/catalog';

const DIR = join(__dirname, '..', '..', 'assets', 'items');
const drawings = readdirSync(DIR).filter((f) => f.endsWith('.webp'));

test('every catalog item has its own drawing', () => {
  const missing = ITEM_IDS.filter((id) => !drawings.includes(`${id}.webp`));
  assert.deepEqual(missing, [], 'draw assets/items/<id>.webp for each new catalog item');
});

test('every drawing belongs to a catalog item', () => {
  const ids: readonly string[] = ITEM_IDS;
  const orphans = drawings.filter((f) => !ids.includes(f.replace(/\.webp$/, '')));
  assert.deepEqual(orphans, [], 'delete art that no catalog item uses, or add the item to src/domain/catalog.ts');
});

test('no drawing is a copy of another', () => {
  const byHash = new Map<string, string>();
  for (const f of drawings) {
    const hash = createHash('sha256').update(readFileSync(join(DIR, f))).digest('hex');
    const twin = byHash.get(hash);
    assert.equal(twin, undefined, `${f} is a copy of ${twin}; draw the real icon`);
    byHash.set(hash, f);
  }
});
