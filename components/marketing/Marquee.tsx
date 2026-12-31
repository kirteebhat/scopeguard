import React from "react";
import { Asterisk, Pause, Play } from "lucide-react";

/**
 * A slow strip of short phrases. The second copy only exists to make the loop seamless, so it is
 * hidden from screen readers. Pauses on hover, and the switch below pauses every looping animation
 * on the page. With reduced motion it becomes a wrapped list and the switch is not needed.
 */
export function Marquee({ items, label }: { items: string[]; label: string }) {
  const list = (copy: boolean) => (
    <ul
      aria-label={copy ? undefined : label}
      aria-hidden={copy || undefined}
      className={`flex shrink-0 flex-wrap items-center justify-center motion-safe:flex-nowrap ${copy ? "marquee-copy" : ""}`}
    >
      {items.map((item) => (
        <li key={item} className="flex items-center gap-8 whitespace-nowrap px-4 py-1 text-base text-ink-3">
          {item}
          <Asterisk aria-hidden="true" className="h-4 w-4 text-faint" />
        </li>
      ))}
    </ul>
  );

  return (
    <div>
      <div className="marquee overflow-hidden py-6">
        <div className="marquee-track">
          {list(false)}
          {list(true)}
        </div>
      </div>
      <div className="mx-auto flex max-w-6xl justify-end px-4 pb-3 sm:px-6 motion-reduce:hidden">
        <label className="relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-line text-ink-3 transition-colors hover:bg-surface-2 hover:text-ink has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand">
          <input type="checkbox" className="motion-pause peer absolute inset-0 cursor-pointer appearance-none rounded-full" />
          <Pause aria-hidden="true" className="h-4 w-4 peer-checked:hidden" />
          <Play aria-hidden="true" className="hidden h-4 w-4 peer-checked:block" />
          <span className="sr-only">Pause animations</span>
        </label>
      </div>
    </div>
  );
}
