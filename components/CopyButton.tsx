"use client";

import { useState } from "react";

// Account number waghera copy karne ka button.
// "dark" = gehre (teal) background par safed button.
// copyLabel / copiedLabel: button ki likhai (content files ke "labels" se aati hai).
export default function CopyButton({
  value,
  copyLabel,
  copiedLabel,
  dark = false,
}: {
  value: string;
  copyLabel: string;
  copiedLabel: string;
  dark?: boolean;
}) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(value.replace(/\s/g, ""));
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
      className={`shrink-0 rounded-full border px-3 py-0.5 max-md:min-h-11 max-md:px-4 font-sans text-xs font-semibold transition rtl:leading-[2.2] ${
        dark ? "border-white/60 text-white hover:bg-white/15" : "border-brand-700 text-brand-800 hover:bg-brand-50"
      }`}
    >
      <span aria-live="polite">{done ? copiedLabel : copyLabel}</span>
    </button>
  );
}
