"use client";

import { useId, useState, useTransition } from "react";
import AdmissionStatus, { type Contact, type StatusText } from "@/components/AdmissionStatus";
import { offline, useConfirm, useUnsavedWarning } from "@/components/admin/hooks";
import { Card, Notice, UrduHelp, buttonStyles } from "@/components/admin/ui";
import { saveAdmissionSettings, type SettingsResult } from "@/lib/admin/admission-settings-actions";
import { fromInput, momentText, toInput, type AdmissionState, type Choice } from "@/lib/admission-settings";
import { dirOf, languages, type Lang } from "@/lib/i18n";

type Draft = Omit<AdmissionState, "fee"> & { fee: string };
type Views = Record<Lang, { text: StatusText; contact: Contact }>;

const toDraft = (s: AdmissionState): Draft => ({ ...s, fee: String(s.fee) });
const ready = (c: Choice) => c.value.trim() && c.en.trim() && c.ur.trim();

function ChoiceList({ title, help, list, saved, onChange }: { title: string; help: string; list: Choice[]; saved: Choice[]; onChange: (l: Choice[]) => void }) {
  const id = useId();
  const set = (i: number, part: Partial<Choice>) => onChange(list.map((c, j) => (j === i ? { ...c, ...part } : c)));
  return (
    <Card>
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="mt-1 text-sm text-muted">{help}</p>
      <ul className="mt-4 grid gap-3">
        {list.map((c, i) => {
          const added = i >= saved.length; // nayi cheez hamesha aakhir mein aati hai
          return (
            <li key={i} className={`grid items-end gap-3 rounded-xl border border-brand-200 p-4 sm:grid-cols-[1fr_1fr_auto] ${c.on ? "" : "bg-gray-50"}`}>
              <div className="field">
                <label htmlFor={`${id}${i}en`}>English name</label>
                {/* Nayi cheez: angrezi naam hi database mein pakki value ban jata hai. Baad mein sirf dikhne wala naam badalta hai. */}
                <input id={`${id}${i}en`} maxLength={added ? 50 : 80} value={c.en} onChange={(e) => set(i, added ? { en: e.target.value, value: e.target.value.trim() } : { en: e.target.value })} />
              </div>
              <div className="field">
                <label htmlFor={`${id}${i}ur`}>Urdu name</label>
                <input id={`${id}${i}ur`} lang="ur" dir="rtl" maxLength={80} value={c.ur} onChange={(e) => set(i, { ur: e.target.value })} />
              </div>
              <label className="flex cursor-pointer items-center gap-2 pb-2.5 font-semibold">
                <input type="checkbox" className="h-5 w-5 accent-brand-700" checked={c.on} onChange={(e) => set(i, { on: e.target.checked })} /> Available
              </label>
              <p className="text-sm text-muted sm:col-span-3">
                {added ? "New. " : ""}Saved in applications as <b>{c.value || "…"}</b>
                {added && <button type="button" className="ms-3 font-semibold text-red-700 underline" onClick={() => onChange(list.filter((_, j) => j !== i))}>Remove</button>}
              </p>
            </li>
          );
        })}
      </ul>
      <button type="button" disabled={list.length >= 30} className={`${buttonStyles.outline} mt-3`} onClick={() => onChange([...list, { value: "", en: "", ur: "", on: true }])}>Add another</button>
    </Card>
  );
}

export default function AdmissionSettings({ initial, views }: { initial: AdmissionState; views: Views }) {
  const id = useId();
  const [saved, setSaved] = useState(initial);
  const [d, setD] = useState(() => toDraft(initial));
  const [result, setResult] = useState<SettingsResult>({});
  const [lang, setLang] = useState<Lang>("en");
  const [pending, startSaving] = useTransition();
  const [ask, dialog] = useConfirm();
  const dirty = JSON.stringify(d) !== JSON.stringify(toDraft(saved));
  useUnsavedWarning(dirty);
  // Server se nayi haalat aaye (jaise kisi aur owner ne badli) aur yahan kuch adhoora na ho to wo dikhayein
  const [seen, setSeen] = useState(initial);
  if (seen !== initial) {
    setSeen(initial);
    if (!dirty && initial.revision >= saved.revision) {
      setSaved(initial);
      setD(toDraft(initial));
    }
  }
  const set = (part: Partial<Draft>) => {
    setD((old) => ({ ...old, ...part }));
    setResult({});
  };

  async function save() {
    const fee = Number(d.fee);
    if (!/^\d+$/.test(d.fee.trim()) || fee < 1) return setResult({ error: "Enter the fee as a whole number, for example 500." });
    if (![...d.classes, ...d.centres].every(ready)) return setResult({ error: "Write the English and Urdu name of every class and test centre, or remove the empty one." });
    const to = d.open ? "OPEN" : "CLOSED";
    const changed = d.open !== saved.open;
    const yes = await ask({
      title: changed ? (d.open ? "Open admissions now?" : "Close admissions now?") : "Save these settings?",
      danger: changed && !d.open,
      yes: changed ? (d.open ? "Yes, open now" : "Yes, close now") : "Save",
      text: (
        <div className="grid gap-2">
          <p>After saving, admissions are <b>{to}</b>.</p>
          {d.open ? <p>Families can send applications{d.closesAt ? <> until <b>{momentText(d.closesAt, "en")}</b> (Pakistan time), then the form closes by itself</> : ""}.</p>
            : <p>The form is hidden and no application or document is accepted{d.opensAt ? <>. It opens by itself on <b>{momentText(d.opensAt, "en")}</b> (Pakistan time)</> : ""}. Donations and messages keep working.</p>}
          {!d.open && d.closesAt && <p>It then closes on <b>{momentText(d.closesAt, "en")}</b>.</p>}
          <p>The website changes as soon as you save.</p>
        </div>
      ),
    });
    if (!yes) return;
    startSaving(async () => {
      try {
        const r = await saveAdmissionSettings({ ...d, fee }, saved.revision);
        setResult(r);
        if (r.state) {
          setSaved(r.state);
          setD(toDraft(r.state));
        }
      } catch {
        setResult({ error: offline });
      }
    });
  }

  const notice = (key: "openNotice" | "closedNotice", title: string) => (
    <Card>
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="mt-1 text-sm text-muted">Leave empty to show the standard sentence.</p>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        {languages.map((l) => (
          <div key={l} className="field">
            <label htmlFor={`${id}${key}${l}`}>{l === "en" ? "English" : "Urdu"}</label>
            <textarea id={`${id}${key}${l}`} lang={l} dir={dirOf(l)} rows={4} maxLength={1000} value={d[key][l]} onChange={(e) => set({ [key]: { ...d[key], [l]: e.target.value } })} />
          </div>
        ))}
      </div>
    </Card>
  );
  const moment = (key: "opensAt" | "closesAt", label: string) => (
    <div className="field">
      <label htmlFor={`${id}${key}`}>{label}</label>
      <input id={`${id}${key}`} type="datetime-local" value={toInput(d[key])} onChange={(e) => set({ [key]: fromInput(e.target.value) })} />
      {d[key] && <button type="button" className="mt-1 text-sm font-semibold text-brand-800 underline" onClick={() => set({ [key]: null })}>Clear</button>}
    </div>
  );
  const preview = (open: boolean) => <AdmissionStatus state={{ ...d, open, fee: Number(d.fee) || 0 }} lang={lang} {...views[lang]} />;

  return (
    <div className="grid gap-4">
      <p className={`rounded-2xl p-5 text-lg font-bold ring-1 ${saved.open ? "bg-green-50 text-green-900 ring-green-300" : "bg-red-50 text-red-900 ring-red-200"}`}>Admissions are {saved.open ? "OPEN" : "CLOSED"} now</p>

      <Card>
        <h2 className="text-lg font-bold">Open or closed</h2>
        <div role="radiogroup" aria-label="Open or closed" className="mt-3 flex flex-wrap gap-3">
          {[true, false].map((v) => (
            <label key={String(v)} className="flex min-w-32 cursor-pointer items-center gap-2 rounded-btn border border-brand-200 px-5 py-3 font-bold has-checked:border-brand-700 has-checked:bg-brand-50">
              {/* Band karte hi purani tareekhein khali: warna form dobara khul sakta hai */}
              <input type="radio" name={`${id}open`} className="h-5 w-5 accent-brand-700" checked={d.open === v} onChange={() => set({ open: v, opensAt: null, closesAt: null })} /> {v ? "Open" : "Closed"}
            </label>
          ))}
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {!d.open && moment("opensAt", "Open by itself on (optional)")}
          {(d.open || d.opensAt) && moment("closesAt", "Close by itself on (optional)")}
        </div>
        <p className="mt-2 text-sm text-muted">Dates and times are Pakistan time.</p>
        <UrduHelp className="mt-2">تاریخ خالی چھوڑ سکتے ہیں۔ تاریخ لکھیں تو اس وقت داخلے خود کھل یا بند ہو جائیں گے۔</UrduHelp>
      </Card>

      {notice("openNotice", "Notice when open")}
      {notice("closedNotice", "Notice when closed")}

      <Card>
        <h2 className="text-lg font-bold">Entry test and fee</h2>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          <div className="field"><label htmlFor={`${id}test`}>Entry test date (optional)</label><input id={`${id}test`} type="date" value={d.testDate ?? ""} onChange={(e) => set({ testDate: e.target.value || null })} /></div>
          <div className="field"><label htmlFor={`${id}fee`}>Registration fee (rupees)</label><input id={`${id}fee`} inputMode="numeric" maxLength={7} value={d.fee} onChange={(e) => set({ fee: e.target.value })} /></div>
        </div>
      </Card>

      <ChoiceList title="Classes" help="Turn a class off to hide it from the form. Old applications do not change." list={d.classes} saved={saved.classes} onChange={(classes) => set({ classes })} />
      <ChoiceList title="Entry test centres" help="Turn a centre off to hide it from the form. Old applications do not change." list={d.centres} saved={saved.centres} onChange={(centres) => set({ centres })} />

      <Card>
        <label className="flex cursor-pointer items-start gap-3 font-semibold">
          <input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-brand-700" checked={d.showOnHome} onChange={(e) => set({ showOnHome: e.target.checked })} /> Show the notice at the top of the home page too
        </label>
      </Card>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Preview (not saved yet)</h2>
          <div role="group" aria-label="Preview language" className="flex gap-2">
            {languages.map((l) => <button key={l} type="button" aria-pressed={lang === l} className={lang === l ? buttonStyles.primary : buttonStyles.outline} onClick={() => setLang(l)}>{l === "en" ? "English" : "Urdu"}</button>)}
          </div>
        </div>
        <div className="mt-4 grid items-start gap-4 xl:grid-cols-2">
          {[true, false].map((open) => (
            <div key={String(open)}>
              <p className="mb-2 text-sm font-semibold text-muted">{open ? "When open" : "When closed"}{open === d.open ? " (your choice now)" : ""}</p>
              <div lang={lang} dir={dirOf(lang)} className={lang === "ur" ? "font-urdu leading-[2.1]" : ""}>{preview(open)}</div>
            </div>
          ))}
        </div>
      </Card>

      <div className="sticky bottom-0 z-10 grid gap-3 rounded-2xl border border-brand-200 bg-white p-4 shadow-lg">
        <Notice state={result} />
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" disabled={pending || !dirty} className={buttonStyles.primary} onClick={save}>{pending ? "Saving…" : "Save"}</button>
          <button type="button" disabled={pending || !dirty} className={buttonStyles.outline} onClick={() => { setD(toDraft(saved)); setResult({}); }}>Undo changes</button>
          {dirty && <span className="text-sm text-muted">Not saved yet</span>}
        </div>
      </div>
      {dialog}
    </div>
  );
}
