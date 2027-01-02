"use client";

import Image from "next/image";
import { useId, useRef, useState, type ReactNode } from "react";
import ImagePicker from "@/components/admin/ImagePicker";
import { offline, useConfirm, useUnsavedWarning } from "@/components/admin/hooks";
import TickerPreview from "@/components/admin/TickerPreview";
import { Card, Notice, UrduHelp, buttonStyles } from "@/components/admin/ui";
import { discardDraft, publishDraft, saveDraft, type SaveResult } from "@/lib/admin/content-actions";
import type { Loaded } from "@/lib/admin/content-data";
import { formatDate } from "@/lib/admin/format";
import { changesBetween, emptyItem, type Both, type Change, type Errors, type Item, type ItemValue, type SectionData, type Value } from "@/lib/content/editable";
import { fromInput, toInput } from "@/lib/admission-settings";
import { iconChoices, sectionById, type Field, type ItemField, type ListField } from "@/lib/content/schema";
import { Icon } from "@/components/ui";
import { themes } from "@/lib/themes";
import { sitePages } from "@/lib/ticker";

const small = "rounded-lg border border-brand-200 bg-white px-3 py-1.5 text-sm font-semibold text-brand-900 hover:bg-brand-50 disabled:opacity-40";
const hasError = (errors: Errors, key: string) => Object.keys(errors).some((e) => e === key || e.startsWith(`${key}.`));

function ErrorText({ id, text }: { id: string; text?: string }) {
  return text ? <p id={id} className="mt-1 text-sm font-semibold text-red-700">{text}</p> : null;
}
function Help({ text }: { text?: string }) {
  return text ? <p className="mb-1 text-sm text-muted">{text}</p> : null;
}

type InputProps = { field: Field | ItemField; value: Value; name: string; errors: Errors; onChange: (v: Value) => void };

function FieldInput({ field: f, value, name, errors, onChange }: InputProps) {
  const id = useId();
  switch (f.kind) {
    case "text": {
      const v = value as Both;
      return (
        <fieldset className="min-w-0">
          <legend className="font-bold">{f.label}</legend>
          <Help text={f.help} />
          <div className="grid gap-3 md:grid-cols-2">
            {(["en", "ur"] as const).map((lang) => {
              const error = errors[`${name}.${lang}`];
              const props = {
                id: `${id}-${lang}`,
                lang,
                dir: lang === "ur" ? "rtl" : "ltr",
                value: v[lang],
                maxLength: f.max,
                "aria-invalid": !!error,
                "aria-describedby": error ? `${id}-${lang}-e` : undefined,
                onChange: (e: { target: { value: string } }) => onChange({ ...v, [lang]: e.target.value }),
              };
              return (
                <div key={lang} className="field min-w-0">
                  <label htmlFor={props.id} className="!text-sm !text-muted">{lang === "en" ? "English" : "Urdu"}<span className="sr-only">: {f.label}</span></label>
                  {f.long || (f.max && f.max > 100) ? <textarea {...props} rows={Math.min(10, Math.max(3, Math.ceil(v[lang].length / 55)))} /> : <input {...props} />}
                  {f.max && f.max > 100 && <p className="mt-1 text-xs text-muted">{v[lang].length} / {f.max}</p>}
                  <ErrorText id={`${id}-${lang}-e`} text={error} />
                </div>
              );
            })}
          </div>
        </fieldset>
      );
    }
    case "shared":
      return (
        <div className="field max-w-xl">
          <label htmlFor={id}>{f.label}</label>
          <Help text={f.help} />
          <input id={id} value={value as string} lang={f.format === "arabic" ? "ar" : undefined} dir={f.format === "arabic" ? "rtl" : "ltr"} aria-invalid={!!errors[name]} aria-describedby={`${id}-e`} list={f.format === "link" ? `${id}-pages` : undefined} onChange={(e) => onChange(e.target.value)} />
          {f.format === "link" && <datalist id={`${id}-pages`}>{sitePages.map((p) => <option key={p} value={p} />)}</datalist>}
          <ErrorText id={`${id}-e`} text={errors[name]} />
        </div>
      );
    case "choice":
      return (
        <div role="radiogroup" aria-label={f.label}>
          <p className="font-bold">{f.label}</p>
          <Help text={f.help} />
          <div className="mt-1 flex flex-wrap gap-2">
            {f.options.map((o) => (
              <label key={o.value} className="flex cursor-pointer items-center gap-2 rounded-btn border border-brand-200 px-4 py-2 font-semibold has-checked:border-brand-700 has-checked:bg-brand-50">
                <input type="radio" name={id} className="h-4 w-4 accent-brand-700" checked={value === o.value} onChange={() => onChange(o.value)} /> {o.label}
              </label>
            ))}
          </div>
        </div>
      );
    case "moment":
      return (
        <div className="field max-w-xl">
          <label htmlFor={id}>{f.label}</label>
          <div className="flex flex-wrap items-center gap-3">
            <input id={id} type="datetime-local" max="2100-12-31T23:59" className="!w-auto" value={toInput(value as string)} aria-invalid={!!errors[name]} aria-describedby={`${id}-e`} onChange={(e) => onChange(fromInput(e.target.value) ?? "")} />
            <span className="text-sm text-muted">Pakistan time</span>
            {value && <button type="button" className="text-sm font-semibold text-brand-800 underline" onClick={() => onChange("")}>Clear</button>}
          </div>
          <ErrorText id={`${id}-e`} text={errors[name]} />
        </div>
      );
    case "icon":
      return (
        <div role="radiogroup" aria-label={f.label}>
          <p className="mb-1 font-bold">{f.label}</p>
          <div className="flex flex-wrap gap-2">
            {iconChoices.map((i) => (
              <button key={i.name} type="button" role="radio" aria-checked={value === i.name} aria-label={i.label} title={i.label} onClick={() => onChange(i.name)} className={`grid h-10 w-10 place-items-center rounded-lg border ${value === i.name ? "border-brand-700 bg-brand-700 text-white" : "border-brand-200 text-brand-800"}`}>
                <Icon name={i.name} className="h-5 w-5" />
              </button>
            ))}
          </div>
        </div>
      );
    case "theme":
      return (
        <div role="radiogroup" aria-label={f.label} className="grid gap-3 sm:grid-cols-2">
          {themes.map((t) => (
            <button key={t.id} type="button" role="radio" aria-checked={value === t.id} onClick={() => onChange(t.id)} className={`flex items-center gap-3 rounded-xl border-2 p-4 text-start font-bold ${value === t.id ? "border-brand-700" : "border-brand-100"}`}>
              <span className="flex overflow-hidden rounded-lg">{t.colors.map((c) => <span key={c} className="h-10 w-8" style={{ background: c }} />)}</span>
              {t.name}{value === t.id && " ✓"}
            </button>
          ))}
        </div>
      );
    case "image":
      return (
        <div>
          <p className="mb-1 font-bold">{f.label}</p>
          <div className="flex flex-wrap items-center gap-4">
            {value ? <span className="relative block h-28 w-40 overflow-hidden rounded-xl bg-brand-100"><Image src={value as string} alt="" fill sizes="160px" className="object-contain" /></span> : <span className="text-muted">No photo yet</span>}
            <ImagePicker label={value ? "Change photo" : "Choose photo"} onPick={onChange} />
          </div>
          <ErrorText id={`${id}-e`} text={errors[name]} />
        </div>
      );
    case "images": {
      const v = value as string[];
      const move = (i: number, by: number) => {
        const next = [...v];
        [next[i], next[i + by]] = [next[i + by], next[i]];
        onChange(next);
      };
      return (
        <div>
          <p className="font-bold">{f.label}</p>
          <Help text={f.min === f.max ? `This place needs exactly ${f.min} photos.` : `${f.min} to ${f.max} photos.`} />
          <ul className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {v.map((src, i) => (
              <li key={src} className="overflow-hidden rounded-xl border border-brand-200">
                <span className="relative block aspect-[4/3] bg-brand-100"><Image src={src} alt="" fill sizes="220px" className="object-cover" /></span>
                <span className="flex justify-between gap-1 p-2">
                  <button type="button" className={small} disabled={i === 0} aria-label={`Move photo ${i + 1} earlier`} onClick={() => move(i, -1)}><Icon name="chevron" className="h-4 w-4 rotate-180" /></button>
                  <button type="button" className={small} disabled={i === v.length - 1} aria-label={`Move photo ${i + 1} later`} onClick={() => move(i, 1)}><Icon name="chevron" className="h-4 w-4" /></button>
                  <button type="button" className={`${small} text-red-700`} aria-label={`Remove photo ${i + 1}`} onClick={() => onChange(v.filter((x) => x !== src))}>Remove</button>
                </span>
              </li>
            ))}
          </ul>
          {v.length < f.max && <div className="mt-3"><ImagePicker label="Add photo" onPick={(src) => !v.includes(src) && onChange([...v, src])} /></div>}
          <ErrorText id={`${id}-e`} text={errors[name]} />
        </div>
      );
    }
    case "list":
      return <ListInput field={f} value={value} name={name} errors={errors} onChange={onChange} />;
  }
}

const titleOf = (f: ListField, item: Item) => {
  const v = item.values[f.fields[0].path];
  return (typeof v === "string" ? v : Array.isArray(v) ? "" : v.en || v.ur) || `New ${f.item}`;
};

function ListInput({ field: f, value, name, errors, onChange }: Omit<InputProps, "field"> & { field: ListField }) {
  const items = value as Item[];
  const [ask, dialog] = useConfirm();
  const [added, setAdded] = useState<string | null>(null);
  const move = (i: number, by: number) => {
    const next = [...items];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    onChange(next);
  };
  const update = (id: string, part: Partial<Item>) => onChange(items.map((x) => (x._id === id ? { ...x, ...part } : x)));
  return (
    <div>
      <p className="font-bold">{f.label}</p>
      <Help text={f.help} />
      <ErrorText id={`${name}-e`} text={errors[name]} />
      <ul className="mt-2 grid gap-2">
        {items.map((item, i) => {
          const bad = hasError(errors, `${name}.${i}`);
          return (
            <li key={item._id} className={`rounded-xl border ${bad ? "border-red-500" : "border-brand-200"} ${item._hidden ? "bg-gray-100" : "bg-white"}`}>
              <details open={bad || item._id === added || undefined}>
                <summary className="flex cursor-pointer items-center gap-2 p-3">
                  <span className="min-w-0 flex-1 truncate font-semibold">{i + 1}. <bdi>{titleOf(f, item)}</bdi></span>
                  {item._hidden && <span className="rounded-full bg-gray-300 px-2 text-xs font-bold">Hidden</span>}
                  <span className="text-sm text-brand-800 underline">Edit</span>
                </summary>
                <div className="grid gap-4 border-t border-brand-100 p-3">
                  {f.fields.map((x) => (
                    <FieldInput key={x.path} field={x} value={item.values[x.path]} name={`${name}.${i}.${x.path}`} errors={errors} onChange={(v) => update(item._id, { values: { ...item.values, [x.path]: v as ItemValue } })} />
                  ))}
                </div>
              </details>
              <div className="flex flex-wrap gap-2 px-3 pb-3">
                <button type="button" className={small} disabled={i === 0} aria-label={`Move ${titleOf(f, item)} up`} onClick={() => move(i, -1)}>Move up</button>
                <button type="button" className={small} disabled={i === items.length - 1} aria-label={`Move ${titleOf(f, item)} down`} onClick={() => move(i, 1)}>Move down</button>
                <button type="button" className={small} onClick={() => update(item._id, { _hidden: !item._hidden })}>{item._hidden ? "Show" : "Hide"}</button>
                {!f.locked && (
                  <button
                    type="button"
                    className={`${small} text-red-700`}
                    onClick={async () => {
                      if (await ask({ title: `Delete this ${f.item}?`, text: titleOf(f, item), yes: "Delete", danger: true })) onChange(items.filter((x) => x._id !== item._id));
                    }}
                  >
                    Delete
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {!f.locked && items.length < f.max && (
        <button
          type="button"
          className={`${buttonStyles.outline} mt-3`}
          onClick={() => {
            const item = emptyItem(f);
            setAdded(item._id);
            onChange([...items, item]);
          }}
        >
          Add {f.item}
        </button>
      )}
      {dialog}
    </div>
  );
}

export default function SectionEditor({ id, initial }: { id: string; initial: Loaded }) {
  const section = sectionById(id)!;
  const [base, setBase] = useState(initial);
  const [data, setData] = useState<SectionData>(initial.data);
  const [dirty, setDirty] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [notice, setNotice] = useState<SaveResult>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [changes, setChanges] = useState<Change[]>([]);
  const [password, setPassword] = useState("");
  const [publishError, setPublishError] = useState("");
  const publishBox = useRef<HTMLDialogElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const [ask, dialog] = useConfirm();
  useUnsavedWarning(dirty);

  // Server se naya mawad aaya (publish ya restore ke baad) aur yahan kuch adhoora nahi: naya dikhayein
  const [seen, setSeen] = useState(initial);
  if (initial !== seen) {
    setSeen(initial);
    if (!dirty && (initial.revision !== base.revision || initial.version !== base.version)) {
      setBase(initial);
      setData(initial.data);
      setErrors({});
    }
  }

  const report = (r: SaveResult) => {
    setNotice(r);
    setErrors(r.errors ?? {});
    top.current?.scrollIntoView({ block: "start" });
  };

  // Draft ka number wapas deta hai, ya null agar save na ho saka
  async function save(): Promise<{ revision: number; errors: Errors } | null> {
    if (!dirty && base.revision !== null) return { revision: base.revision, errors };
    const r = await saveDraft(id, data, base.revision, base.version);
    if (r.error || r.revision === undefined) {
      report(r);
      return null;
    }
    setBase((b) => ({ ...b, revision: r.revision!, draftAt: new Date().toISOString() }));
    setDirty(false);
    return { revision: r.revision, errors: r.errors ?? {} };
  }
  const run = async (name: string, job: () => Promise<void>) => {
    setBusy(name);
    try {
      await job();
    } catch {
      report({ error: offline });
    } finally {
      setBusy(null);
    }
  };

  const onSave = () =>
    run("save", async () => {
      const r = await save();
      if (r) report(Object.keys(r.errors).length ? { ok: "Draft saved. Some fields need attention before you can publish.", errors: r.errors } : { ok: "Draft saved. Visitors cannot see it until you publish." });
    });

  const onPreview = (lang: "en" | "ur") => {
    const tab = window.open("about:blank", "_blank"); // click ke foran baad, warna browser rok deta hai
    run("preview", async () => {
      const r = dirty ? await save() : { errors: {} };
      if (r && tab) tab.location.href = `/admin/preview?section=${id}&lang=${lang}`;
      else tab?.close();
    });
  };

  const onPublish = () =>
    run("publish", async () => {
      const list = changesBetween(section, base.live, data);
      if (!list.length) return report({ error: "There is nothing new to publish." });
      const r = await save();
      if (!r) return;
      if (Object.keys(r.errors).length) return report({ error: "Please correct the marked fields before publishing. Your draft is saved.", errors: r.errors });
      setChanges(list);
      setPassword("");
      setPublishError("");
      publishBox.current?.showModal();
    });

  const confirmPublish = () =>
    run("publish", async () => {
      const r = await publishDraft(id, base.revision!, password);
      setPassword("");
      if (r.error && !r.errors) return setPublishError(r.error);
      publishBox.current?.close();
      report(r);
    });

  const onDiscard = async () => {
    if (!(await ask({ title: "Delete this draft?", text: "Your unpublished changes on this page will be lost. The website itself does not change.", yes: "Delete draft", danger: true }))) return;
    run("discard", async () => {
      const r = await discardDraft(id);
      if (!r.loaded) return report({ error: r.error });
      setBase(r.loaded);
      setData(r.loaded.data);
      setDirty(false);
      report({ ok: "The draft was deleted. You are looking at the live version." });
    });
  };

  const state: ReactNode = dirty ? "You have changes that are not saved." : base.revision !== null ? `Draft${base.draftAt ? ` saved ${formatDate(base.draftAt)}` : ""}, not published yet.` : "Same as the live website.";
  const bar = (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" disabled={!!busy || !dirty} className={buttonStyles.outline} onClick={onSave}>{busy === "save" ? "Saving…" : "Save draft"}</button>
      <button type="button" disabled={!!busy} className={buttonStyles.outline} onClick={() => onPreview("en")}>Preview English</button>
      <button type="button" disabled={!!busy} className={buttonStyles.outline} onClick={() => onPreview("ur")}>Preview Urdu</button>
      <button type="button" disabled={!!busy || (!dirty && base.revision === null)} className={buttonStyles.primary} onClick={onPublish}>{busy === "publish" ? "Please wait…" : "Publish"}</button>
      {(base.revision !== null || dirty) && <button type="button" disabled={!!busy} className="px-2 text-sm font-semibold text-red-700 underline" onClick={onDiscard}>Delete draft</button>}
    </div>
  );

  return (
    <div ref={top} className="grid scroll-mt-4 gap-4 pb-28">
      <Notice state={notice} />
      {id === "highlights" && <TickerPreview data={data} />}
      {section.groups.map((g, i) => {
        const bad = g.fields.some((f) => hasError(errors, f.path));
        return (
          <Card key={g.title} className={`!p-0 ${bad ? "!border-red-500" : ""}`}>
            <details open={bad || section.groups.length <= 2 || i === 0 || undefined}>
              <summary className="cursor-pointer p-4 text-lg font-bold text-brand-900 md:px-6">{g.title}{bad && <span className="ms-2 text-sm text-red-700">needs attention</span>}</summary>
              <div className="grid gap-6 border-t border-brand-100 p-4 md:p-6">
                {g.help && <p className="text-sm text-muted">{g.help}</p>}
                {g.fields.map((f) => (
                  <FieldInput
                    key={f.path}
                    field={f}
                    value={data[f.path]}
                    name={f.path}
                    errors={errors}
                    onChange={(v) => {
                      setData((d) => ({ ...d, [f.path]: v }));
                      setDirty(true);
                    }}
                  />
                ))}
              </div>
            </details>
          </Card>
        );
      })}

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-brand-200 bg-white/95 backdrop-blur">
        <div className="container-x flex flex-wrap items-center justify-between gap-2 py-3">
          <p role="status" className={`text-sm ${dirty ? "font-bold text-crimson-700" : "text-muted"}`}>{state}</p>
          {bar}
        </div>
      </div>

      <dialog ref={publishBox} aria-label="Publish" className="m-auto max-h-[90vh] w-[min(94vw,44rem)] rounded-2xl p-6 backdrop:bg-black/50">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            confirmPublish();
          }}
        >
          <h2 className="text-lg font-bold">Publish these changes?</h2>
          <p className="text-muted">Visitors will see them right away.</p>
          <UrduHelp>{section.owner ? "ہر نمبر دوبارہ غور سے دیکھیں۔ غلط نمبر پر گئی رقم واپس لینا مشکل ہے۔" : "شائع کرتے ہی یہ تبدیلیاں سب کو نظر آئیں گی۔"}</UrduHelp>
          <ul className="my-4 grid max-h-[45vh] gap-3 overflow-y-auto">
            {changes.map((c, i) => (
              <li key={i} className="rounded-lg border border-brand-200 p-3 text-sm">
                <p className="font-bold">{c.label}</p>
                <p className="mt-1 break-words"><span className="font-semibold text-red-700">Old: </span><bdi>{c.before}</bdi></p>
                <p className="break-words"><span className="font-semibold text-green-800">New: </span><bdi>{c.after}</bdi></p>
              </li>
            ))}
          </ul>
          {section.owner && (
            <div className="field mb-3">
              <label htmlFor="publish-password">Your password</label>
              <input id="publish-password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
          )}
          <Notice state={{ error: publishError }} />
          <div className="mt-4 flex justify-end gap-2">
            <button type="button" className={buttonStyles.outline} onClick={() => publishBox.current?.close()}>Cancel</button>
            <button disabled={!!busy} className={buttonStyles.primary}>{busy ? "Publishing…" : "Publish now"}</button>
          </div>
        </form>
      </dialog>
      {dialog}
    </div>
  );
}
