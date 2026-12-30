"use client";

import React, { useLayoutEffect, useRef } from "react";

export interface CountUpProps {
  value: number;
  duration?: number;
  className?: string;
}

/**
 * Counts up to a figure on the first view of a page in this session.
 *
 * The server renders the real number, so it is right without JavaScript and never mismatches on
 * hydration. Later visits, data refreshes and reduced motion show the number straight away.
 */
export function CountUp({ value, duration = 700, className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node || value === 0) return;
    if (document.documentElement.dataset.introSeen !== undefined) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const final = node.textContent;
    let frame = 0;
    let start: number | null = null;
    const step = (time: number) => {
      start ??= time;
      const progress = Math.min((time - start) / duration, 1);
      node.textContent = Math.round(value * (1 - (1 - progress) ** 3)).toLocaleString("en-US");
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    node.textContent = "0";
    frame = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(frame);
      node.textContent = final;
    };
  }, [value, duration]);

  // Keyed so a changed figure replaces the node this effect may have written to.
  return (
    <span key={value} ref={ref} className={className}>
      {value.toLocaleString("en-US")}
    </span>
  );
}
