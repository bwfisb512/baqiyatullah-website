// Admin panel ke chhote mushtarka hisse. Admin ki likhai angrezi mein hai,
// jahan zaroorat ho wahan neeche Urdu mein madad (UrduHelp).
import type { ReactNode } from "react";

export const buttonStyles = {
  primary: "rounded-btn bg-brand-700 px-5 py-2.5 font-bold text-white transition hover:bg-brand-800 disabled:opacity-60",
  outline: "rounded-btn border border-brand-200 bg-white px-4 py-2 font-semibold text-brand-900 transition hover:bg-brand-50 disabled:opacity-60",
  danger: "rounded-btn bg-red-700 px-5 py-2.5 font-bold text-white transition hover:bg-red-800 disabled:opacity-60",
};

export function UrduHelp({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p lang="ur" dir="rtl" className={`line-width font-urdu text-sm leading-[2.2] text-muted ${className}`}>
      {children}
    </p>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-brand-200 bg-white p-5 md:p-6 ${className}`}>{children}</section>;
}

export function PageTitle({ title, help }: { title: string; help?: string }) {
  return (
    <div className="mb-6">
      <h1 className="font-display text-2xl text-brand-900 md:text-3xl">{title}</h1>
      {help && <UrduHelp className="mt-1 text-start">{help}</UrduHelp>}
    </div>
  );
}

// Kamyabi (ok) ya ghalti (error) ka paigham. Screen reader bhi parh kar sunata hai.
export function Notice({ state }: { state: { ok?: string; error?: string } }) {
  return (
    <div aria-live="polite">
      {state.error && <p className="rounded-lg bg-red-50 p-3 text-red-800">{state.error}</p>}
      {state.ok && <p className="rounded-lg bg-brand-50 p-3 text-brand-900">{state.ok}</p>}
    </div>
  );
}

export function Loading() {
  return (
    <div role="status" className="grid gap-4">
      <span className="sr-only">Loading…</span>
      <div className="h-8 w-56 animate-pulse rounded-lg bg-brand-100" />
      <div className="h-40 animate-pulse rounded-2xl bg-brand-100" />
    </div>
  );
}
