"use client";

import { useEffect, type RefObject } from "react";

/** How far the light moves toward the pointer each frame; lower feels heavier. */
const EASING = 0.14;

/**
 * Publishes the pointer position over an element as CSS variables: `--mx`/`--my` in pixels for
 * lighting, and `--px`/`--py` from -1 to 1 for depth. It writes styles directly, so pointer
 * movement never re-renders React, and it stops requesting frames once the values settle.
 */
export function usePointerVars(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const element = ref.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    let frame = 0;
    let target = { x: 0, y: 0 };
    // Measured with the pointer event, so the frame loop only ever writes styles.
    let size = { width: 1, height: 1 };
    let current: { x: number; y: number } | null = null;

    const paint = () => {
      const from = current ?? target;
      current = {
        x: from.x + (target.x - from.x) * EASING,
        y: from.y + (target.y - from.y) * EASING,
      };
      const settled = Math.abs(target.x - current.x) < 0.5 && Math.abs(target.y - current.y) < 0.5;
      if (settled) current = target;

      element.style.setProperty("--mx", `${current.x.toFixed(1)}px`);
      element.style.setProperty("--my", `${current.y.toFixed(1)}px`);
      if (fine.matches) {
        element.style.setProperty("--px", ((current.x / size.width) * 2 - 1).toFixed(3));
        element.style.setProperty("--py", ((current.y / size.height) * 2 - 1).toFixed(3));
      }
      frame = settled ? 0 : requestAnimationFrame(paint);
    };

    const aim = (event: PointerEvent) => {
      const box = element.getBoundingClientRect();
      size = { width: box.width || 1, height: box.height || 1 };
      target = { x: event.clientX - box.left, y: event.clientY - box.top };
      current ??= { x: box.width / 2, y: box.height * 0.45 };
      if (!frame) frame = requestAnimationFrame(paint);
    };

    element.addEventListener("pointermove", aim, { passive: true });
    element.addEventListener("pointerdown", aim, { passive: true });
    return () => {
      element.removeEventListener("pointermove", aim);
      element.removeEventListener("pointerdown", aim);
      cancelAnimationFrame(frame);
    };
  }, [ref]);
}
