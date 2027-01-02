"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type FocusEvent, type PointerEvent } from "react";
import { fetchState, type AdmissionState } from "@/lib/admission-settings";
import { dirOf, localize, type Lang } from "@/lib/i18n";
import { hasLangChoice, onLangChoice } from "@/lib/lang-cookie";
import { activeCaptions, tickerSpeeds, type Shown, type Ticker as TickerData } from "@/lib/ticker";
import { useEveryMinute } from "@/lib/use-every-minute";

// Ghari: har 10 second. Server par null, is liye patti sirf browser mein banti hai (tareekh ka faisla wahin hota hai).
const tick = (notify: () => void) => {
  const timer = setInterval(notify, 10000);
  return () => clearInterval(timer);
};
const clock = () => Math.floor(Date.now() / 10000) * 10000;
const noClock = () => null;

const calm = "(prefers-reduced-motion: reduce)";
const onCalm = (notify: () => void) => {
  const q = matchMedia(calm);
  q.addEventListener("change", notify);
  return () => q.removeEventListener("change", notify);
};
const isCalm = () => matchMedia(calm).matches;

// Dakhle ki haalat. Jawab na aaye to null: ghalat "dakhla khula hai" kabhi na dikhe.
function AdmissionWatch({ onState }: { onState: (s: AdmissionState) => void }) {
  const check = useCallback(() => void fetchState().then((s) => s && onState(s)), [onState]);
  useEveryMinute(check);
  return null;
}

// Likhai + tareekhon ka hisaab. Website aur admin ka preview dono yehi istemal karte hain.
export function LiveTicker({ data, lang, preview = false }: { data: TickerData; lang: Lang; preview?: boolean }) {
  const now = useSyncExternalStore(tick, clock, noClock);
  const [admission, setAdmission] = useState<AdmissionState | null>(null);
  const captions = now === null || data.enabled !== "on" ? [] : activeCaptions(data, lang, now, admission);
  return (
    <>
      {data.enabled === "on" && data.admission.enabled === "on" && <AdmissionWatch onState={setAdmission} />}
      {captions.length > 0 && <Strip captions={captions} data={data} lang={lang} preview={preview} />}
    </>
  );
}

// Website ki patti (layout mein). Jagah aur chhupne ke usool globals.css (.ticker-bar) mein hain.
export default function Ticker({ data, lang }: { data: TickerData; lang: Lang }) {
  const pathname = usePathname();
  const chosen = useSyncExternalStore(onLangChoice, hasLangChoice, () => false);
  if (data.enabled !== "on" || (data.place !== "all" && pathname !== localize(lang, "/"))) return null;
  // Zaban ka sawal isi jagah khulta hai: jawab milne tak patti chhupi rahe (DonateBar ki tarah)
  return (
    <div data-hidden={lang === "en" && !chosen} className="ticker-bar">
      <LiveTicker data={data} lang={lang} />
    </div>
  );
}

function CaptionText({ caption: c, copy, newTab }: { caption: Shown; copy?: boolean; newTab?: boolean }) {
  if (!c.href) return <bdi>{c.text}</bdi>;
  // copy: sirf nazar ke liye. Mouse se khulta hai, magar Tab aur screen reader is par nahi rukte.
  const props = {
    className: "underline decoration-gold-300 underline-offset-4 hover:text-gold-300",
    ...(copy ? { tabIndex: -1, onMouseDown: (e: { preventDefault: () => void }) => e.preventDefault() } : {}),
    ...(c.external || newTab ? { target: "_blank", rel: "noreferrer" } : {}),
  };
  return c.external ? <a href={c.href} {...props}><bdi>{c.text}</bdi></a> : <Link href={c.href} prefetch={false} {...props}><bdi>{c.text}</bdi></Link>;
}

function Strip({ captions, data, lang, preview }: { captions: Shown[]; data: TickerData; lang: Lang; preview: boolean }) {
  const still = useSyncExternalStore(onCalm, isCalm, () => false);
  const [stopped, setStopped] = useState(false); // button se
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [touch, setTouch] = useState(false);
  const lift = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(lift.current), []);
  const paused = stopped || hover || focus || touch;

  const pointer = (e: PointerEvent) => {
    if (e.pointerType === "mouse") return setHover(e.type !== "pointerleave");
    clearTimeout(lift.current);
    if (e.type === "pointerdown") setTouch(true);
    else if (e.type !== "pointerenter") lift.current = setTimeout(() => setTouch(false), 2500); // ungli uthne ke baad parhne ka waqt
  };
  const shared = { captions, paused, newTab: preview };
  return (
    <section aria-label={data.label} lang={lang} dir={dirOf(lang)} className="ticker on-dark bg-brand-900 text-white">
      <p aria-hidden className="ticker-label bg-gold-300 text-ink">{data.label}</p>
      <div
        className="ticker-window"
        onPointerEnter={pointer}
        onPointerLeave={pointer}
        onPointerDown={pointer}
        onPointerUp={pointer}
        onPointerCancel={pointer}
        onFocus={(e) => setFocus(e.target.matches(":focus-visible"))}
        onBlur={() => setFocus(false)}
      >
        {still ? <OneByOne {...shared} /> : <Moving {...shared} speed={tickerSpeeds[data.speed] ?? tickerSpeeds.normal} rtl={lang === "ur"} />}
      </div>
      <button type="button" aria-label={stopped ? data.play : data.pause} title={stopped ? data.play : data.pause} onClick={() => setStopped(!stopped)} className="ticker-button">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="h-5 w-5">
          {stopped ? <path d="M8 5v14l11-7z" /> : <path d="M6 5h4v14H6zM14 5h4v14h-4z" />}
        </svg>
      </button>
    </section>
  );
}

// Ek hi fehrist kai dafa qatar mein: pehli asal (screen reader, Tab), baqi sirf nazar ke liye.
// Patti theek ek fehrist jitna sarakti hai, phir shuru se: jor nazar nahi aata.
function Moving({ captions, paused, speed, rtl, newTab }: { captions: Shown[]; paused: boolean; speed: number; rtl: boolean; newTab: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [size, setSize] = useState({ list: 0, window: 0 });
  useEffect(() => {
    const [inner, outer] = [list.current!, track.current!.parentElement!];
    const watch = new ResizeObserver(() => setSize({ list: inner.getBoundingClientRect().width, window: outer.clientWidth }));
    watch.observe(inner);
    watch.observe(outer);
    return () => watch.disconnect();
  }, []);
  const copies = size.list ? Math.ceil(size.window / size.list) : 0;

  // Tab se kisi link par aayein aur wo screen se bahar ho: patti wahin le jayein
  const reveal = (e: FocusEvent<HTMLElement>) => {
    const [move] = track.current!.getAnimations();
    if (!move || !size.list || !e.target.matches(":focus-visible")) return;
    const [a, b] = [list.current!.getBoundingClientRect(), e.target.closest("li")!.getBoundingClientRect()];
    const ahead = rtl ? a.right - b.right : b.left - a.left;
    move.currentTime = (ahead / speed) * 1000;
  };

  const item = (c: Shown, i: number, copy: boolean) => <li key={i} className="ticker-item"><CaptionText caption={c} copy={copy} newTab={newTab} /></li>;
  return (
    <div
      ref={track}
      onFocus={reveal}
      className={size.list ? "ticker-track ticker-moving" : "ticker-track"}
      style={{ "--ticker-shift": `${rtl ? size.list : -size.list}px`, animationDuration: `${size.list / speed}s`, animationPlayState: paused ? "paused" : "running" } as React.CSSProperties}
    >
      <ul ref={list} className="ticker-list">{captions.map((c, i) => item(c, i, false))}</ul>
      {Array.from({ length: copies }, (_, n) => <ul key={n} aria-hidden className="ticker-list">{captions.map((c, i) => item(c, i, true))}</ul>)}
    </div>
  );
}

// "Reduce motion": sarakna nahi, ek ek caption. Sab ek hi khane mein hain, is liye unchai nahi badalti;
// jo nazar nahi aati wo bhi screen reader ke liye maujood hai.
function OneByOne({ captions, paused, newTab }: { captions: Shown[]; paused: boolean; newTab: boolean }) {
  const [index, setIndex] = useState(0);
  const now = index % captions.length;
  const length = captions[now].text.length;
  useEffect(() => {
    if (paused || captions.length < 2) return;
    const timer = setTimeout(() => setIndex(now + 1), Math.max(5000, length * 90));
    return () => clearTimeout(timer);
  }, [paused, captions.length, now, length]);
  return (
    <ul className="ticker-still">
      {captions.map((c, i) => (
        <li key={i} onFocus={() => setIndex(i)} className={i === now ? "" : "pointer-events-none opacity-0"}><CaptionText caption={c} newTab={newTab} /></li>
      ))}
    </ul>
  );
}
