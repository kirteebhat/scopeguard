import React from "react";

/**
 * Original line drawings for the four steps: ink outlines with one orange accent, coloured by
 * theme tokens. They are decoration, so each is hidden from screen readers.
 */
const ink = "rgb(var(--ink))";
const paper = "rgb(var(--surface))";
const sun = "rgb(var(--sun))";
const soft = "rgb(var(--frame))";

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 200 140"
      className="h-full w-full"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke={ink}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

/** A contract with its agreed lines and a fence around it. */
export function BaselineArt() {
  return (
    <Frame>
      <path d="M62 18h58l22 22v82H62z" fill={paper} />
      <path d="M120 18v22h22" />
      <path d="M76 56h50M76 70h50M76 84h32" />
      <circle cx="120" cy="104" r="14" fill={sun} stroke="none" />
      <path d="m114 104 4 4 8-9" stroke={paper} strokeWidth="2.5" />
      <path d="M36 122h128" />
      <path d="M44 122V96M156 122V96" />
      <path d="M36 104h16M148 104h16" stroke={sun} />
    </Frame>
  );
}

/** An hours-times-rate sum, with the new total picked out. */
export function DraftArt() {
  return (
    <Frame>
      <rect x="34" y="24" width="96" height="92" rx="10" fill={paper} />
      <path d="M48 44h44M48 58h66M48 72h54" />
      <rect x="48" y="86" width="68" height="16" rx="8" fill={soft} stroke="none" />
      <rect x="110" y="66" width="56" height="58" rx="10" fill={sun} stroke="none" />
      <path d="M124 82h28M124 94h28M124 108h16" stroke={paper} strokeWidth="2.5" />
      <path d="m146 30 16-10-4 18z" fill={paper} />
      <path d="M138 44c2-8 8-14 16-18" />
    </Frame>
  );
}

/** A sealed link travelling from the studio to the client. */
export function LinkArt() {
  return (
    <Frame>
      <rect x="20" y="52" width="58" height="42" rx="8" fill={paper} />
      <path d="M32 66h34M32 78h20" />
      <path d="M82 72c14-30 30-30 46-6" strokeDasharray="4 7" />
      <path d="m132 56-2 14-13-6" />
      <rect x="120" y="70" width="60" height="44" rx="8" fill={paper} />
      <path d="M138 92a8 8 0 0 1 8-8h8a8 8 0 0 1 0 16h-4M162 92a8 8 0 0 1-8 8h-8a8 8 0 0 1 0-16h4" stroke={sun} />
      <path d="M36 112h28M128 126h44" stroke={soft} strokeWidth="6" />
    </Frame>
  );
}

/** A phone showing the decision, with the yes pressed. */
export function ApproveArt() {
  return (
    <Frame>
      <rect x="68" y="12" width="64" height="116" rx="14" fill={paper} />
      <path d="M90 22h20" />
      <path d="M82 42h36M82 54h26" />
      <rect x="80" y="70" width="40" height="18" rx="9" fill={sun} stroke="none" />
      <path d="m93 79 5 5 9-10" stroke={paper} strokeWidth="2.5" />
      <rect x="80" y="96" width="40" height="18" rx="9" />
      <path d="M132 96c10-2 18 0 24 8l8 18M132 96c-6 1-8-7 0-9l20-4" fill={paper} />
      <path d="M44 58l10 6M40 80h12M46 102l10-6" stroke={soft} strokeWidth="4" />
    </Frame>
  );
}
