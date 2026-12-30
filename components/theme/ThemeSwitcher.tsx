"use client";

import React, { useId, useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { THEME_STORAGE_KEY, type ThemePreference } from "@/lib/theme";

const CHANGE_EVENT = "scopeguard-theme-change";

const OPTIONS: Array<{ value: ThemePreference; label: string; icon: typeof Sun }> = [
  { value: "light", label: "Light theme", icon: Sun },
  { value: "dark", label: "Dark theme", icon: Moon },
  { value: "system", label: "Match system theme", icon: Monitor },
];

// Kept in memory too, so switching still works when storage is blocked.
let memoryPreference: ThemePreference | null = null;

function readPreference(): ThemePreference {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === "light" || stored === "dark" || stored === "system") return stored;
  } catch {
    // Storage can be unavailable (privacy modes); fall through.
  }
  return memoryPreference ?? "system";
}

function applyTheme(preference: ThemePreference) {
  const dark =
    preference === "dark" ||
    (preference === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
}

/** Notifies on changes from this tab, other tabs, and the operating system. */
function subscribe(onChange: () => void) {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const sync = () => {
    applyTheme(readPreference());
    onChange();
  };
  media.addEventListener("change", sync);
  window.addEventListener("storage", sync);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    media.removeEventListener("change", sync);
    window.removeEventListener("storage", sync);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function setPreference(next: ThemePreference) {
  memoryPreference = next;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // Not persisted, but still applied for this visit.
  }

  const update = () => {
    applyTheme(next);
    window.dispatchEvent(new Event(CHANGE_EVENT));
  };
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduced && typeof document.startViewTransition === "function") {
    document.startViewTransition(update);
  } else {
    update();
  }
}

export function ThemeSwitcher({ className }: { className?: string }) {
  // The server cannot know the preference, so it renders with nothing selected.
  const preference = useSyncExternalStore(subscribe, readPreference, () => null);
  const groupName = useId();

  return (
    <fieldset
      className={cn(
        "inline-flex items-center gap-0.5 rounded-lg border border-line bg-surface-2/60 p-0.5",
        className
      )}
    >
      <legend className="sr-only">Colour theme</legend>
      {OPTIONS.map(({ value, label, icon: Icon }) => (
        <label
          key={value}
          title={label}
          className={cn(
            "relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-md transition-colors",
            "has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand",
            preference === value ? "bg-elevated text-ink shadow-card" : "text-ink-3 hover:text-ink"
          )}
        >
          <input
            type="radio"
            name={groupName}
            value={value}
            checked={preference === value}
            onChange={() => setPreference(value)}
            className="absolute inset-0 cursor-pointer appearance-none rounded-md"
            aria-label={label}
          />
          <Icon className="h-4 w-4" aria-hidden="true" />
        </label>
      ))}
    </fieldset>
  );
}
