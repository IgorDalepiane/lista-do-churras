import assert from 'node:assert/strict';
import { test } from 'node:test';
import { type BannerEvent, type BannerState, INITIAL_BANNER, reduceBanner } from './bannerPolicy';

function run(events: BannerEvent[], from: BannerState = INITIAL_BANNER): BannerState {
  return events.reduce(reduceBanner, from);
}

test('com consentimento o banner carrega e aparece', () => {
  assert.deepEqual(run([{ type: 'consent', attempt: 0, ok: true }, { type: 'loaded', attempt: 0 }]), {
    attempt: 0,
    phase: 'shown',
  });
});

test('falha seguida de nova tentativa começa um pedido novo, que pode aparecer', () => {
  const failed = run([{ type: 'consent', attempt: 0, ok: true }, { type: 'failed', attempt: 0 }]);
  assert.equal(failed.phase, 'failed');
  const retried = reduceBanner(failed, { type: 'retry' });
  assert.deepEqual(retried, { attempt: 1, phase: 'consent' });
  assert.deepEqual(run([{ type: 'consent', attempt: 1, ok: true }, { type: 'loaded', attempt: 1 }], retried), {
    attempt: 1,
    phase: 'shown',
  });
});

test('consentimento negado bloqueia e uma nova tentativa pergunta de novo', () => {
  const blocked = run([{ type: 'consent', attempt: 0, ok: false }]);
  assert.equal(blocked.phase, 'blocked');
  assert.deepEqual(reduceBanner(blocked, { type: 'retry' }), { attempt: 1, phase: 'consent' });
});

test('nova tentativa com o banner na tela não faz nada', () => {
  const shown = run([{ type: 'consent', attempt: 0, ok: true }, { type: 'loaded', attempt: 0 }]);
  assert.deepEqual(reduceBanner(shown, { type: 'retry' }), shown);
});

test('nova tentativa enquanto ainda carrega ou pergunta consentimento não faz nada', () => {
  const loading = run([{ type: 'consent', attempt: 0, ok: true }]);
  assert.deepEqual(reduceBanner(loading, { type: 'retry' }), loading);
  assert.deepEqual(reduceBanner(INITIAL_BANNER, { type: 'retry' }), INITIAL_BANNER);
});

test('falha de atualização depois de aparecer mantém o último anúncio', () => {
  const shown = run([{ type: 'consent', attempt: 0, ok: true }, { type: 'loaded', attempt: 0 }]);
  assert.deepEqual(reduceBanner(shown, { type: 'failed', attempt: 0 }), shown);
});

test('resposta atrasada de uma tentativa antiga é ignorada', () => {
  const retried = run([{ type: 'consent', attempt: 0, ok: true }, { type: 'failed', attempt: 0 }, { type: 'retry' }]);
  assert.deepEqual(reduceBanner(retried, { type: 'consent', attempt: 0, ok: false }), retried);
  const loading = reduceBanner(retried, { type: 'consent', attempt: 1, ok: true });
  assert.deepEqual(reduceBanner(loading, { type: 'failed', attempt: 0 }), loading);
  assert.deepEqual(reduceBanner(loading, { type: 'loaded', attempt: 0 }), loading);
});
