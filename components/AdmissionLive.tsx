"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import AdmissionStatus, { type Contact, type StatusText } from "@/components/AdmissionStatus";
import { fetchState, type AdmissionState } from "@/lib/admission-settings";
import { localize, type Lang } from "@/lib/i18n";

// Dakhle ki taza haalat. Safha cache se aata hai (purana ho sakta hai), is liye khulte hi, phir har
// minute, aur tab par wapas aane par database se poochte hain. Jawab na aaye to pichhli haalat rehti hai.
function useLiveState(initial: AdmissionState) {
  const [live, setLive] = useState<{ from: AdmissionState; state: AdmissionState }>({ from: initial, state: initial });
  const refresh = useCallback(async () => {
    const state = await fetchState();
    if (state) setLive({ from: initial, state });
    return state;
  }, [initial]);
  useEffect(() => {
    const check = () => {
      if (!document.hidden) void refresh();
    };
    check();
    const timer = setInterval(check, 60000);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [refresh]);
  // Server se nayi haalat aa jaye to wo chalegi
  return { state: live.from === initial ? live.state : initial, refresh };
}

type Live = { state: AdmissionState; refresh: () => Promise<AdmissionState | null>; started: boolean; start: () => void };
const LiveContext = createContext<Live | null>(null);
export function useAdmission() {
  const live = useContext(LiveContext);
  if (!live) throw new Error("AdmissionLive ke andar hona chahiye");
  return live;
}

export function AdmissionLive({ initial, children }: { initial: AdmissionState; children: ReactNode }) {
  const { state, refresh } = useLiveState(initial);
  const [started, setStarted] = useState(false);
  const value = useMemo(() => ({ state, refresh, started, start: () => setStarted(true) }), [state, refresh, started]);
  return <LiveContext value={value}>{children}</LiveContext>;
}

type Props = { lang: Lang; text: StatusText; contact: Contact };

export function LiveStatus(props: Props) {
  return <AdmissionStatus state={useAdmission().state} {...props} />;
}

// Form wala hissa. Band ho to ghayab, magar jis ne likhna shuru kar diya ho uska form kabhi nahi hat-ta.
export function WhenOpen({ children }: { children: ReactNode }) {
  const { state, started } = useAdmission();
  return state.open || started ? children : null;
}

// Home page ka notice (sirf jab admin ne on kiya ho)
export function HomeAdmission({ initial, ...props }: Props & { initial: AdmissionState }) {
  const { state } = useLiveState(initial);
  if (!state.showOnHome) return null;
  return (
    <section className="container-x pt-8">
      <AdmissionStatus state={state} compact {...props} />
      <Link href={localize(props.lang, state.open ? "/admission#form" : "/admission")} className="mt-3 inline-flex rounded-btn bg-brand-700 px-6 py-3 font-bold text-white transition hover:bg-brand-800">
        {state.open ? props.text.applyButton : props.text.detailsButton}
      </Link>
    </section>
  );
}
