import assert from 'node:assert/strict';
import { test } from 'node:test';
import { decideReview, freshReviewMemory, parseReviewMemory, serializeReviewMemory, type ReviewMemory } from './policy';

const DAY = 24 * 60 * 60 * 1000;
const T0 = 1_000_000_000_000;

function asks(times: number[], interstitial = false, from: ReviewMemory = freshReviewMemory(T0)): boolean[] {
  let memory = from;
  return times.map((now) => {
    const d = decideReview(memory, { now, interstitialShownThisSession: interstitial });
    memory = d.memory;
    return d.ask;
  });
}

test('pede avaliação só no segundo sucesso, e só depois de dois dias de uso', () => {
  assert.deepEqual(asks([T0, T0 + DAY]), [false, false]);
  assert.deepEqual(asks([T0, T0 + 2 * DAY]), [false, true]);
});

test('não pede logo depois de um anúncio de tela cheia', () => {
  assert.deepEqual(asks([T0, T0 + 3 * DAY], true), [false, false]);
});

test('espera 120 dias entre pedidos e pede no máximo três vezes', () => {
  const t = (d: number) => T0 + d * DAY;
  assert.deepEqual(
    asks([t(0), t(3), t(4), t(100), t(124), t(250), t(380), t(600)]),
    [false, true, false, false, true, true, false, false],
  );
});

test('memória salva volta igual; memória estragada recomeça do zero', () => {
  const m: ReviewMemory = { firstSeenAt: T0, successes: 4, prompts: 1, lastPromptAt: T0 + DAY };
  assert.deepEqual(parseReviewMemory(serializeReviewMemory(m), T0 + 9 * DAY), m);
  for (const raw of [null, '{', '[]', JSON.stringify({ ...m, successes: -1 }), JSON.stringify({ ...m, lastPromptAt: 'x' })]) {
    assert.deepEqual(parseReviewMemory(raw, T0 + 9 * DAY), freshReviewMemory(T0 + 9 * DAY), String(raw));
  }
});
