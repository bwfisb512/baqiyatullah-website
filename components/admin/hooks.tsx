"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { buttonStyles } from "@/components/admin/ui";

export const offline = "Could not reach the server. Please check your internet and try again.";

// Wohi sawal wala dabba (dialog) har jagah: "Kya waqai mitana hai?"
// Istemal: if (await ask({...})) { ... }
type Question = { title: string; text: ReactNode; yes: string; danger?: boolean };
export function useConfirm() {
  const dialog = useRef<HTMLDialogElement>(null);
  const answer = useRef<(v: boolean) => void>(undefined);
  const [q, setQ] = useState<Question | null>(null);
  const ask = useCallback((question: Question) => {
    setQ(question);
    dialog.current?.showModal();
    return new Promise<boolean>((resolve) => (answer.current = resolve));
  }, []);
  const close = (v: boolean) => {
    answer.current?.(v);
    dialog.current?.close();
  };
  const node = (
    <dialog ref={dialog} aria-label={q?.title} onCancel={() => answer.current?.(false)} className="m-auto w-[min(92vw,28rem)] rounded-2xl p-6 backdrop:bg-black/50">
      <h2 className="text-lg font-bold">{q?.title}</h2>
      <div className="mt-2 break-words text-muted">{q?.text}</div>
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <button type="button" autoFocus className={buttonStyles.outline} onClick={() => close(false)}>Cancel</button>
        <button type="button" className={q?.danger ? buttonStyles.danger : buttonStyles.primary} onClick={() => close(true)}>{q?.yes}</button>
      </div>
    </dialog>
  );
  return [ask, node] as const;
}

// Save kiye baghair safha chhorne par rokna: tab band karna, reload, ya andar ka koi link
export function useUnsavedWarning(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const unload = (e: BeforeUnloadEvent) => e.preventDefault();
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a[href]");
      if (!a || a.getAttribute("target") === "_blank" || e.ctrlKey || e.metaKey) return;
      if (!window.confirm("You have changes that are not saved. Leave this page without saving?")) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", unload);
    document.addEventListener("click", click, true);
    return () => {
      window.removeEventListener("beforeunload", unload);
      document.removeEventListener("click", click, true);
    };
  }, [dirty]);
}

// Fehrist: filter badalne par server se dobara lana (likhte waqt thora ruk kar)
export function useRecords<F extends { page?: number }, T>(search: (f: F) => Promise<{ rows: T[]; total: number }>, first: F) {
  const [filters, setFilters] = useState(first);
  const [result, setResult] = useState<{ rows: T[]; total: number } | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const latest = useRef(0);

  const load = useCallback(
    async (f: F) => {
      const no = ++latest.current;
      setState("loading");
      try {
        const r = await search(f);
        if (no !== latest.current) return; // is se nayi talash chal chuki hai
        setResult(r);
        setState("ready");
      } catch {
        if (no === latest.current) setState("error");
      }
    },
    [search],
  );
  useEffect(() => {
    const t = setTimeout(() => load(filters), 300);
    return () => clearTimeout(t);
  }, [filters, load]);

  // Filter badle to pehle safhe par wapas
  const change = (part: Partial<F>) => setFilters((f) => ({ ...f, page: 0, ...part }));
  return { filters, change, result, state, reload: () => load(filters) };
}
