"use client";

import { useEffect } from "react";

/**
 * Lets the entrance sequence play once. After it has had time to finish, elements marked
 * `intro` stop animating for the rest of the session.
 */
export function IntroOnce() {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      document.documentElement.dataset.introSeen = "";
    }, 1400);
    return () => window.clearTimeout(timer);
  }, []);

  return null;
}
