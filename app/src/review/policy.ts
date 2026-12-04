// When to ask for a Play rating: only after the app helped (a save, a share, a finished
// checklist), rate-limited on top of Google's own quota, and never right after a full-screen ad.
export type ReviewMemory = {
  readonly firstSeenAt: number;
  readonly successes: number;
  readonly prompts: number;
  readonly lastPromptAt: number | null;
};

const DAY_MS = 24 * 60 * 60 * 1000;

export const REVIEW_RULES = {
  minSuccesses: 2,
  minDaysSinceFirstSeen: 2,
  minDaysBetweenPrompts: 120,
  maxPrompts: 3,
} as const;

/** Counts the success, then asks only if every rule passes. */
export function decideReview(
  memory: ReviewMemory,
  facts: { readonly now: number; readonly interstitialShownThisSession: boolean },
): { memory: ReviewMemory; ask: boolean } {
  const successes = memory.successes + 1;
  const ask =
    successes >= REVIEW_RULES.minSuccesses &&
    facts.now - memory.firstSeenAt >= REVIEW_RULES.minDaysSinceFirstSeen * DAY_MS &&
    memory.prompts < REVIEW_RULES.maxPrompts &&
    (memory.lastPromptAt === null || facts.now - memory.lastPromptAt >= REVIEW_RULES.minDaysBetweenPrompts * DAY_MS) &&
    !facts.interstitialShownThisSession;
  return {
    ask,
    memory: ask ? { ...memory, successes, prompts: memory.prompts + 1, lastPromptAt: facts.now } : { ...memory, successes },
  };
}

export function freshReviewMemory(now: number): ReviewMemory {
  return { firstSeenAt: now, successes: 0, prompts: 0, lastPromptAt: null };
}

export function parseReviewMemory(raw: string | null, now: number): ReviewMemory {
  try {
    const m: unknown = raw === null ? null : JSON.parse(raw);
    if (typeof m !== 'object' || m === null) return freshReviewMemory(now);
    const { firstSeenAt, successes, prompts, lastPromptAt } = m as Record<string, unknown>;
    const count = (v: unknown) => typeof v === 'number' && Number.isInteger(v) && v >= 0;
    if (typeof firstSeenAt !== 'number' || !count(successes) || !count(prompts)) return freshReviewMemory(now);
    if (lastPromptAt !== null && typeof lastPromptAt !== 'number') return freshReviewMemory(now);
    return { firstSeenAt, successes: successes as number, prompts: prompts as number, lastPromptAt };
  } catch {
    return freshReviewMemory(now);
  }
}

export function serializeReviewMemory(m: ReviewMemory): string {
  return JSON.stringify(m);
}
