"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Icon, Ltr } from "@/components/ui";
import {
  applyClasses, documentKinds, fatherAliveValue, fatherDeceasedValue, plainDigits, submitOnce, testCentres,
  type DocumentKind, type Submission,
} from "@/lib/admission";
import type { Content } from "@/lib/content";
import { saveForm } from "@/lib/supabase";
import { prepareFile, uploadDocument, type Prepared } from "@/lib/upload";

type Text = Content["forms"]["admission"];
type ErrorKey = keyof Text["errors"];
type Errors = Record<string, ErrorKey>;
// path = Storage mein pohanch chuki hai: dobara koshish par ye file phir nahi jati
type Doc = { name: string; file?: Prepared; percent?: number; path?: string };
type Docs = Partial<Record<DocumentKind, Doc>>;

// Purani publish ki hui likhai mein * ho to bhi sirf ek * aaye
const clean = (label: string) => label.replace(/[\s*]+$/, "");
const has = (list: readonly string[], v: string) => list.includes(v);

function Label({ text, required, note }: { text: string; required?: boolean; note?: string }) {
  return (
    <>
      {clean(text)}
      {required && <span className="text-red-700" aria-hidden> *</span>}
      {note && <span className="font-normal text-muted"> ({note})</span>}
    </>
  );
}
function ErrorText({ id, text }: { id: string; text?: string }) {
  return text ? <p id={id} className="mt-1 text-sm font-semibold text-red-700">{text}</p> : null;
}
function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0 border-t border-brand-200 pt-6 first:border-0 first:pt-0">
      <legend className="float-start mb-4 w-full text-xl font-bold text-brand-800 rtl:pb-1">{title}</legend>
      <div className="clear-both grid gap-5 md:grid-cols-2">{children}</div>
    </fieldset>
  );
}

// Online dakhla form. Pehle files private storage mein jati hain, phir row "admissions" table mein.
// "text" = form ki likhai. payment / paper / documents = page (server) se bane hue hisse.
export default function AdmissionForm({ text, payment, paper, documents }: { text: Content["forms"]; payment: ReactNode; paper: ReactNode; documents: ReactNode }) {
  const a = text.admission;
  const uid = useId();
  const form = useRef<HTMLFormElement>(null);
  const success = useRef<HTMLHeadingElement>(null);
  const busy = useRef(false);
  const submission = useRef<Submission | null>(null);
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [problem, setProblem] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [father, setFather] = useState("");
  const [sameNumber, setSameNumber] = useState(false);
  const [docs, setDocs] = useState<Docs>({});
  const [done, setDone] = useState({ tracking: "", centre: "", demo: false });

  const orphan = father === fatherDeceasedValue;
  useEffect(() => {
    if (state === "done") success.current?.focus();
  }, [state]);

  const setDoc = (kind: DocumentKind, doc: Doc | undefined) => setDocs((d) => ({ ...d, [kind]: doc }));
  const setError = (name: string, key?: ErrorKey) =>
    setErrors((old) => {
      const next = { ...old };
      if (key) next[name] = key;
      else delete next[name];
      return next;
    });

  async function choose(kind: DocumentKind, file: File | undefined) {
    if (!file) return;
    const { photoOnly } = documentKinds[kind];
    const doc: Doc = { name: file.name };
    setError(kind);
    setDoc(kind, doc);
    const result = await prepareFile(file, photoOnly).catch(() => "type" as const);
    const failed = typeof result === "string";
    // Is dauran hata di gayi ya doosri file chuni gayi ho to purana nateeja chhor dein
    setDocs((d) => (d[kind] !== doc ? d : { ...d, [kind]: failed ? undefined : { ...doc, file: result } }));
    if (failed) setError(kind, result === "size" ? "fileSize" : photoOnly ? "photoType" : "fileType");
  }

  function check(f: FormData) {
    const get = (k: string) => String(f.get(k) ?? "").trim();
    const e: Errors = {};
    for (const k of ["student_name", "father_name", "address"]) if (!get(k)) e[k] = "required";
    if (orphan && !get("guardian_name")) e.guardian_name = "required";

    const birth = get("date_of_birth");
    const age = (Date.now() - Date.parse(birth)) / 31557600000;
    if (!birth) e.date_of_birth = "required";
    else if (!(age > 3 && age < 30)) e.date_of_birth = "date";

    const bForm = plainDigits(get("b_form_no"));
    if (!bForm) e.b_form_no = "required";
    else if (!/^\d{13}$/.test(bForm)) e.b_form_no = "bForm";

    const phoneOk = (v: string) => /^\+?\d{10,15}$/.test(v);
    const phone = plainDigits(get("guardian_phone"));
    const whatsapp = sameNumber ? phone : plainDigits(get("whatsapp_no"));
    if (!phone) e.guardian_phone = "required";
    else if (!phoneOk(phone)) e.guardian_phone = "phone";
    if (!sameNumber && whatsapp && !phoneOk(whatsapp)) e.whatsapp_no = "phone";

    if (!father) e.father_status = "choose";
    if (!has(applyClasses, get("applying_class"))) e.applying_class = "choose";
    if (!has(testCentres, get("test_centre"))) e.test_centre = "choose";
    if (!docs.receipt) e.receipt = "fileMissing";
    if (orphan && !docs["death-certificate"]) e["death-certificate"] = "fileMissing";
    if (!docs.photo) e.photo = "fileMissing";
    if (!f.get("declaration")) e.declaration = "declaration";

    const guardian = get("guardian_name");
    const row = {
      student_name: get("student_name"),
      father_name: get("father_name"),
      date_of_birth: birth,
      nationality: get("nationality") || null,
      b_form_no: bForm.replace(/^(\d{5})(\d{7})(\d)$/, "$1-$2-$3"),
      father_status: father,
      applying_class: get("applying_class"),
      test_centre: get("test_centre"),
      // Database mein guardian_name zaroori hai: walid hayat hon aur khana khali ho to walid hi sarparast
      guardian_name: guardian || get("father_name"),
      guardian_relation: guardian ? null : "Father",
      guardian_phone: phone,
      whatsapp_no: whatsapp || null,
      address: get("address"),
      transaction_id: get("transaction_id") || null,
      declaration_accepted: true,
    };
    return { errors: e, row };
  }

  // Pehli ghalti wale khane par le jana
  const focusFirst = () => setTimeout(() => form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus(), 0);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    const { errors: found, row } = check(new FormData(event.currentTarget));
    setErrors(found);
    setProblem("");
    if (Object.keys(found).length) {
      setProblem(a.checkFields);
      return focusFirst();
    }
    busy.current = true;
    setState("sending");
    try {
      const kinds = (Object.keys(documentKinds) as DocumentKind[]).filter((k) => docs[k] && (orphan || k !== "death-certificate"));
      const paths: Record<string, string> = {};
      const failed: DocumentKind[] = [];
      // Ek ek kar ke: kamzor mobile internet par sab ek sath bhejne se timeout hota hai
      for (const kind of kinds) {
        const doc = docs[kind]!;
        const path = doc.path ?? (await uploadDocument(kind, doc.file!, (percent) => setDoc(kind, { ...doc, percent })));
        setDoc(kind, path ? { ...doc, path } : { ...doc, percent: undefined });
        if (path) paths[documentKinds[kind].column] = path;
        else failed.push(kind);
      }
      if (failed.length) {
        setErrors(Object.fromEntries(failed.map((k) => [k, "upload" as const])));
        setProblem(a.uploadFailed);
        setState("idle");
        return focusFirst();
      }
      const sent = await submitOnce({ ...row, ...paths }, submission.current, (r) => saveForm("admissions", r));
      submission.current = sent.submission;
      if (!sent.result.ok) {
        setProblem(a.error);
        setState("idle");
        return;
      }
      setDone({ tracking: sent.submission.tracking, centre: row.test_centre, demo: !!sent.result.demo });
      setState("done");
    } catch {
      setProblem(a.error);
      setState("idle");
    } finally {
      busy.current = false;
    }
  }

  if (state === "done") {
    return (
      <div className="grid gap-6">
        <div className="rounded-2xl bg-white p-6 text-center ring-1 ring-brand-200 md:p-8">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand-50 text-brand-700"><Icon name="check" className="h-8 w-8" /></span>
          <h3 ref={success} tabIndex={-1} className="font-display mt-3 scroll-mt-32 text-2xl text-brand-800 outline-none">{a.successTitle}</h3>
          <p className="mt-3">{a.successText}</p>
          <p dir="ltr" className="latin mt-2 inline-block rounded-xl bg-white px-6 py-2 text-2xl font-bold text-brand-800 ring-1 ring-brand-200">{done.tracking}</p>
          <p className="mt-3 font-bold">{a.successWrite}</p>
          <p className="mt-5">{a.successCentre} <strong className="text-brand-800">{a.centreOptions.find((o) => o.value === done.centre)?.label ?? done.centre}</strong></p>
          <p className="mt-2 text-muted">{a.successBring}</p>
          {done.demo && <p className="mt-3 text-xs text-muted">{text.demoNote}</p>}
        </div>
        {paper}
        {documents}
      </div>
    );
  }

  const sending = state === "sending";
  const message = (name: string) => (errors[name] ? a.errors[errors[name]] : undefined);
  const errorId = (name: string) => `${uid}${name}-error`;
  // Har khane ki mushtarka cheezein: id, name aur ghalti ka taaluq (screen reader ke liye)
  const bind = (name: string, required = false) => ({
    id: uid + name,
    name,
    "aria-required": required || undefined,
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] ? errorId(name) : undefined,
    onChange: () => errors[name] && setError(name),
  });
  const input = (name: string, label: string, required: boolean, props: React.InputHTMLAttributes<HTMLInputElement> = {}, wide = false) => (
    <div className={`field ${wide ? "md:col-span-2" : ""}`}>
      <label htmlFor={uid + name}><Label text={label} required={required} /></label>
      <input {...bind(name, required)} maxLength={200} {...props} />
      <ErrorText id={errorId(name)} text={message(name)} />
    </div>
  );
  const select = (name: string, label: string, options: readonly { value: string; label: string }[]) => (
    <div className="field">
      <label htmlFor={uid + name}><Label text={label} required /></label>
      <select {...bind(name, true)} defaultValue="">
        <option value="" disabled>{text.select}</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <ErrorText id={errorId(name)} text={message(name)} />
    </div>
  );
  const upload = (kind: DocumentKind, label: string, required: boolean) => {
    const doc = docs[kind];
    const { photoOnly } = documentKinds[kind];
    const status = !doc ? "" : doc.path ? a.uploaded : doc.percent !== undefined ? a.uploading : !doc.file ? a.preparing : "";
    return (
      <div className={`min-w-0 rounded-xl border p-4 ${errors[kind] ? "border-red-300 bg-red-50" : "border-brand-200 bg-brand-50/50"}`}>
        <p id={`${uid}${kind}-label`} className="font-semibold"><Label text={label} required={required} note={required ? undefined : a.optional} /></p>
        <p id={`${uid}${kind}-help`} className="text-sm text-muted">{photoOnly ? a.photoTypes : a.fileTypes}</p>
        {doc && (
          <div className="mt-3 rounded-lg bg-white p-3 ring-1 ring-brand-200">
            <div className="flex items-center gap-3">
              <bdi className="min-w-0 flex-1 truncate text-sm font-semibold">{doc.name}</bdi>
              {!sending && (
                <button type="button" aria-label={`${a.removeFile}: ${clean(label)}`} onClick={() => setDoc(kind, undefined)} className="shrink-0 text-sm font-semibold text-red-700 underline">
                  {a.removeFile}
                </button>
              )}
            </div>
            {doc.percent !== undefined && !doc.path && (
              <div role="progressbar" aria-labelledby={`${uid}${kind}-label`} aria-valuenow={doc.percent} aria-valuemin={0} aria-valuemax={100} className="mt-2 h-2 overflow-hidden rounded-full bg-brand-100">
                <div className="h-full rounded-full bg-brand-700 transition-[width]" style={{ width: `${doc.percent}%` }} />
              </div>
            )}
            {status && (
              <p className="mt-1 flex items-center gap-1 text-sm text-brand-800">
                {doc.path && <Icon name="check" className="h-4 w-4" />}
                {status} {doc.percent !== undefined && !doc.path && <Ltr>{doc.percent}%</Ltr>}
              </p>
            )}
          </div>
        )}
        {/* File hone par bhi input mojood rehta hai (chhupa hua), taa ke ghalti par focus aa sake */}
        <div className="relative mt-3">
          <input
            id={uid + kind}
            type="file"
            disabled={sending}
            accept={photoOnly ? "image/jpeg,image/png" : "image/jpeg,image/png,application/pdf"}
            aria-labelledby={`${uid}${kind}-label ${uid}${kind}-button`}
            aria-required={required || undefined}
            aria-invalid={!!errors[kind]}
            aria-describedby={`${uid}${kind}-help ${errors[kind] ? errorId(kind) : ""}`}
            className="peer sr-only"
            onChange={(e) => {
              choose(kind, e.target.files?.[0]);
              e.target.value = ""; // wahi file dobara chuni ja sake
            }}
          />
          {!sending && (
            <label
              id={`${uid}${kind}-button`}
              htmlFor={uid + kind}
              className="inline-flex cursor-pointer items-center gap-2 rounded-btn border border-brand-700 bg-white px-4 py-2 text-sm font-bold text-brand-800 transition peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-700 hover:bg-brand-50"
            >
              <Icon name="plus" className="h-4 w-4" /> {a.chooseFile}
            </label>
          )}
        </div>
        <ErrorText id={errorId(kind)} text={message(kind)} />
      </div>
    );
  };

  const tick = "mt-1.5 h-5 w-5 shrink-0 accent-brand-700";
  return (
    <form ref={form} noValidate onSubmit={onSubmit} aria-busy={sending} className="grid gap-8 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-brand-200 md:p-8">
      <Part title={a.studentInfo}>
        {input("student_name", a.studentName, true)}
        {input("father_name", a.fatherName, true)}
        {input("date_of_birth", a.dateOfBirth, true, { type: "date" })}
        {input("nationality", a.nationality, false, { defaultValue: a.nationalityDefault, maxLength: 100 })}
        {input("b_form_no", a.bForm, true, { inputMode: "numeric", maxLength: 20, placeholder: "xxxxx-xxxxxxx-x", className: "latin" })}
        <div role="radiogroup" tabIndex={-1} aria-invalid={!!errors.father_status} aria-labelledby={`${uid}father-label`} aria-required aria-describedby={errors.father_status ? errorId("father_status") : undefined}>
          <p id={`${uid}father-label`} className="mb-1 text-[0.95rem] font-semibold"><Label text={a.fatherAlive} required /></p>
          <div className="flex flex-wrap gap-3">
            {/* value Urdu mein hi database mein jati hai (purani darkhwaston jaisi) */}
            {a.fatherAliveOptions.map((o) => (
              <label key={o.value} className="flex min-w-24 cursor-pointer items-center gap-2 rounded-btn border border-brand-200 px-4 py-2 has-checked:border-brand-700 has-checked:bg-brand-50">
                <input
                  type="radio"
                  name="father_status"
                  value={o.value}
                  checked={father === o.value}
                  className="h-4 w-4 accent-brand-700"
                  onChange={() => {
                    setFather(o.value);
                    setError("father_status");
                    if (o.value === fatherAliveValue) {
                      setError("guardian_name");
                      setError("death-certificate");
                      setDoc("death-certificate", undefined);
                    }
                  }}
                />
                {o.label}
              </label>
            ))}
          </div>
          <ErrorText id={errorId("father_status")} text={message("father_status")} />
        </div>
        {select("applying_class", a.applyingClass, a.classOptions)}
        {select("test_centre", a.testCentre, a.centreOptions)}
      </Part>

      <Part title={a.guardianInfo}>
        <div className="field md:col-span-2">
          <label htmlFor={`${uid}guardian_name`}><Label text={a.guardianName} required={orphan} /></label>
          <input {...bind("guardian_name", orphan)} maxLength={200} />
          <p className="mt-1 text-sm text-muted">{a.guardianHelp}</p>
          <ErrorText id={errorId("guardian_name")} text={message("guardian_name")} />
        </div>
        {input("guardian_phone", a.contactNumber, true, { type: "tel", autoComplete: "tel", maxLength: 25, placeholder: "03xx xxxxxxx", className: "latin" })}
        <div>
          {/* Tick ho to khana chhup jata hai, magar likha hua number yaad rehta hai */}
          <div className={sameNumber ? "hidden" : ""}>
            {input("whatsapp_no", a.whatsappNumber, false, { type: "tel", maxLength: 25, placeholder: "03xx xxxxxxx", className: "latin" })}
          </div>
          {sameNumber && <p className="text-[0.95rem] font-semibold">{clean(a.whatsappNumber)}</p>}
          <label className="mt-2 flex cursor-pointer items-start gap-2">
            <input
              type="checkbox"
              checked={sameNumber}
              className={tick}
              onChange={(e) => {
                setSameNumber(e.target.checked);
                setError("whatsapp_no");
              }}
            />
            {a.sameAsContact}
          </label>
        </div>
        {input("address", a.address, true, { maxLength: 500 }, true)}
      </Part>

      <Part title={a.paymentInfo}>
        <div className="md:col-span-2">
          <p className="flex flex-wrap items-baseline gap-x-3">
            <span>{a.feeLabel}:</span>
            <strong className="text-2xl text-brand-800">{a.feeAmount}</strong>
          </p>
          <p className="mt-1 text-muted">{a.paymentText}</p>
          {payment}
        </div>
        {input("transaction_id", a.transactionId, false, { maxLength: 100, autoComplete: "off", className: "latin" })}
      </Part>

      <Part title={a.uploadsInfo}>
        <p className="text-muted md:col-span-2">{a.uploadsText}</p>
        {upload("receipt", a.receipt, true)}
        {orphan && upload("death-certificate", a.deathCertificate, true)}
        {upload("photo", a.photo, true)}
        {upload("guardian-cnic", a.guardianCnicFile, false)}
      </Part>

      <Part title={a.declarationInfo}>
        <div className="md:col-span-2">
          <label className="flex cursor-pointer items-start gap-3">
            <input type="checkbox" value="yes" {...bind("declaration", true)} className={tick} />
            <span><Label text={a.declaration} required /></span>
          </label>
          <ErrorText id={errorId("declaration")} text={message("declaration")} />
        </div>
      </Part>

      <p className="rounded-xl bg-gold-100 p-4 text-sm ring-1 ring-gold-300">{a.bringNote}</p>

      <div aria-live="polite">{problem && <p className="rounded-lg bg-red-50 p-3 text-red-700">{problem}</p>}</div>

      <button
        disabled={sending || Object.values(docs).some((d) => d && !d.file)}
        className="rounded-btn bg-brand-700 px-8 py-3 font-bold text-white shadow-[0_8px_20px_-10px_rgba(11,79,92,0.55)] transition hover:bg-brand-800 disabled:opacity-60 sm:justify-self-start"
      >
        {sending ? text.sending : a.submit}
      </button>
    </form>
  );
}
