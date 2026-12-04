import * as StoreReview from 'expo-store-review';
import { Linking } from 'react-native';
import { PLAY_URL } from '../domain/format';
import { interstitialShownThisSession } from '../monetization/interstitial';
import { kvSlot } from '../store/device';
import { decideReview, parseReviewMemory, serializeReviewMemory } from './policy';

const memorySlot = kvSlot('review_prompt', {
  parse: (raw) => parseReviewMemory(raw, Date.now()),
  serialize: serializeReviewMemory,
});

export async function reviewAfterSuccess(): Promise<void> {
  try {
    const d = decideReview(memorySlot.load(), { now: Date.now(), interstitialShownThisSession: interstitialShownThisSession() });
    memorySlot.save(d.memory);
    if (d.ask && (await StoreReview.isAvailableAsync())) await StoreReview.requestReview();
  } catch {}
}

/** The "Avaliar o app" row: always available, outside Google's prompt quota. */
export async function openStoreListing(): Promise<void> {
  try {
    await Linking.openURL('market://details?id=com.listadochurras.app');
  } catch {
    await Linking.openURL(PLAY_URL).catch(() => {});
  }
}
