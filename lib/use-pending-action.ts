"use client";

import { useCallback, useState } from "react";

/** When to prompt React again. The refreshed page can finish arriving well after the action returns. */
const FOLLOW_UP_MS = [100, 600, 2000];

/**
 * Returns a function that schedules a few harmless state updates, so React applies a refreshed
 * page it has received but not yet shown.
 */
export function useFollowUps(): () => void {
  const [, setFollowUp] = useState(0);

  return useCallback(() => {
    for (const delay of FOLLOW_UP_MS) {
      setTimeout(() => setFollowUp((count) => count + 1), delay);
    }
  }, []);
}

/**
 * Same shape as `useTransition`, for calls to server actions.
 *
 * In production builds, `useTransition`'s `isPending` can stay true for good after an action that
 * calls `revalidatePath` (vercel/next.js discussion #82289), leaving the form's buttons disabled.
 * React has the refreshed page but misses the signal to apply it, until some later state update.
 * So the flag lives in ordinary state, and follow-up updates make React try again.
 */
export function usePendingAction(): [boolean, (action: () => Promise<void>) => void] {
  const [isPending, setIsPending] = useState(false);
  const followUp = useFollowUps();
  const [, rethrow] = useState<never>();

  const run = useCallback((action: () => Promise<void>) => {
    setIsPending(true);
    action()
      .catch((error: unknown) => {
        // Hand the error to the nearest error boundary, as a transition would.
        rethrow(() => {
          throw error;
        });
      })
      .finally(() => {
        setIsPending(false);
        followUp();
      });
  }, [followUp]);

  return [isPending, run];
}
