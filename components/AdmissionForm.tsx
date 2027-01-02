"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useAdmission } from "@/components/AdmissionLive";
import { PrintCard, type PrintData, type PrintSetup } from "@/components/AdmissionPrint";
import { useHideDonateBar } from "@/components/DonateBar";
import { Icon, Ltr } from "@/components/ui";
import {
  documentKinds, fatherAliveValue, fatherDeceasedValue, plainDigits, submitOnce,
  type DocumentKind, type Submission,
} from "@/lib/admission";
import { choiceLabel, dayText, feeText, toInput } from "@/lib/admission-settings";
import type { Content } from "@/lib/content";
import { showField } from "@/lib/show-field";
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
// n = hisse ka number. wide = sirf do column (documents): baqi hisson mein bari screen par teen.
function Part({ n, title, wide, children }: { n: number; title: string; wide?: boolean; children: ReactNode }) {
  return (
    <fieldset className="min-w-0 border-t border-brand-200 pt-8 first:border-0 first:pt-0">
      <legend className="float-start mb-5 flex w-full items-center gap-3 text-xl font-bold text-brand-800 rtl:pb-1">
        <span className="latin grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-700 text-base text-white">{n}</span>
        {title}
      </legend>
      <div className={`clear-both grid gap-5 md:grid-cols-2 ${wide ? "" : "2xl:grid-cols-3"}`}>{children}</div>
    </fieldset>
  );
}

// Online dakhla form. Pehle files private storage mein jati hain, phir row "admissions" table mein.
// "text" = form ki likhai. payment / documents = page (server) se bane hue hisse. print = chhapne wale form ka saman.
// Classes, centres, fee aur khula / band: AdmissionLive se (admin panel > Admission settings).
export default function AdmissionForm({ text, payment, documents, print }: { text: Content["forms"]; payment: ReactNode; documents: ReactNode; print: PrintSetup }) {
  const a = text.admission;
  const { lang } = print;
  const { state: settings, refresh, start } = useAdmission();
  const closed = !settings.open;
  const classes = settings.classes.filter((c) => c.on);
  const centres = settings.centres.filter((c) => c.on);
  const uid = useId();
  const form = useRef<HTMLFormElement>(null);
  useHideDonateBar(form); // Highlights patti form ke upar na aaye
  const success = useRef<HTMLHeadingElement>(null);
  const busy = useRef(false);
  const submission = useRef<Submission | null>(null);
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [problem, setProblem] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [father, setFather] = useState("");
  const [sameNumber, setSameNumber] = useState(false);
  const [docs, setDocs] = useState<Docs>({});
  const [done, setDone] = useState<{ data: PrintData; photo?: string; demo: boolean } | null>(null);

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
    if (!classes.some((c) => c.value === get("applying_class"))) e.applying_class = "choose";
    if (!centres.some((c) => c.value === get("test_centre"))) e.test_centre = "choose";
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
  const focusFirst = () =>
    setTimeout(() => {
      const wrong = form.current?.querySelector<HTMLElement>("[aria-invalid=true]");
      wrong?.focus({ preventScroll: true });
      showField(wrong);
    }, 0);

  // Bhejna nakaam hua: kya is liye ke dakhla abhi band hua, ya class / centre hat gaya?
  async function explain(row: { applying_class: string; test_centre: string }) {
    const now = await refresh();
    if (!now) return null;
    if (!now.open) return a.closedNow;
    const gone: Errors = {};
    if (!now.classes.some((c) => c.on && c.value === row.applying_class)) gone.applying_class = "choose";
    if (!now.centres.some((c) => c.on && c.value === row.test_centre)) gone.test_centre = "choose";
    if (!Object.keys(gone).length) return null;
    setErrors(gone);
    focusFirst();
    return a.choiceGone;
  }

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
      // Files bhejne se pehle dobara poochna: bari files bhej kar "band hai" sunna na pare
      const stop = await explain(row);
      if (stop) {
        setProblem(stop);
        setState("idle");
        return;
      }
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
        const reason = await explain(row);
        if (reason) {
          setProblem(reason);
          setState("idle");
          return;
        }
        setErrors(Object.fromEntries(failed.map((k) => [k, "upload" as const])));
        setProblem(a.uploadFailed);
        setState("idle");
        return focusFirst();
      }
      const sent = await submitOnce({ ...row, ...paths }, submission.current, (r) => saveForm("admissions", r));
      submission.current = sent.submission;
      if (!sent.result.ok) {
        setProblem((await explain(row)) ?? a.error);
        setState("idle");
        return;
      }
      const photo = docs.photo?.file?.blob;
      setDone({
        demo: !!sent.result.demo,
        photo: photo && URL.createObjectURL(photo), // sirf is tab ki memory mein
        data: {
          tracking: sent.submission.tracking,
          submitted: toInput(new Date().toISOString()).slice(0, 10),
          studentName: row.student_name,
          fatherName: row.father_name,
          birth: row.date_of_birth,
          nationality: row.nationality,
          bForm: row.b_form_no,
          fatherStatus: row.father_status,
          className: choiceLabel(settings.classes, row.applying_class, lang),
          guardianName: row.guardian_name,
          relation: row.guardian_relation,
          phone: row.guardian_phone,
          address: row.address,
          centre: choiceLabel(settings.centres, row.test_centre, lang),
          testDate: settings.testDate,
          whatsapp: row.whatsapp_no,
          fee: feeText(settings.fee, lang),
          transaction: row.transaction_id,
          uploaded: kinds,
          declared: true,
        },
      });
      setState("done");
    } catch {
      setProblem(a.error);
      setState("idle");
    } finally {
      busy.current = false;
    }
  }

  if (state === "done" && done) {
    return (
      <div className="grid gap-6">
        <div className="rounded-2xl bg-white p-6 text-center ring-1 ring-brand-200 md:p-8">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand-50 text-brand-700"><Icon name="check" className="h-8 w-8" /></span>
          <h3 ref={success} tabIndex={-1} className="font-display mt-3 scroll-mt-32 text-2xl text-brand-800 outline-none">{a.successTitle}</h3>
          <p className="mt-3">{a.successText}</p>
          <p dir="ltr" className="latin mt-2 inline-block rounded-xl bg-white px-6 py-2 text-2xl font-bold text-brand-800 ring-1 ring-brand-200">{done.data.tracking}</p>
          <p className="mt-5">{a.successCentre} <strong className="text-brand-800">{done.data.centre}</strong></p>
          {done.data.testDate ? (
            <p className="mt-2">{print.text.testDate}: <strong className="text-brand-800">{dayText(done.data.testDate, lang)}</strong></p>
          ) : (
            <p className="mt-2 text-muted">{a.successBring}</p>
          )}
          {done.demo && <p className="mt-3 text-xs text-muted">{text.demoNote}</p>}
        </div>
        <PrintCard data={done.data} setup={print} photo={done.photo} />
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
    <div className={`field ${wide ? "md:col-span-full" : ""}`}>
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
      <div data-field className={`min-w-0 rounded-xl border p-4 ${errors[kind] ? "border-red-300 bg-red-50" : "border-brand-200 bg-brand-50/50"}`}>
        <p id={`${uid}${kind}-label`} className="font-semibold"><Label text={label} required={required} note={required ? undefined : a.optional} /></p>
        <p id={`${uid}${kind}-help`} className="text-sm text-muted">{photoOnly ? a.photoTypes : a.fileTypes}</p>
        {doc && (
          <div className="mt-3 rounded-lg bg-white p-3 ring-1 ring-brand-200">
            <div className="flex items-center gap-3">
              <bdi className="min-w-0 flex-1 truncate text-sm font-semibold">{doc.name}</bdi>
              {!sending && (
                <button type="button" aria-label={`${a.removeFile}: ${clean(label)}`} onClick={() => setDoc(kind, undefined)} className="min-h-11 shrink-0 px-2 text-sm font-semibold text-red-700 underline">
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
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-btn border border-brand-700 bg-white px-4 py-2 text-sm font-bold text-brand-800 transition peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-700 hover:bg-brand-50"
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
    <form ref={form} noValidate onSubmit={onSubmit} onInput={start} aria-busy={sending} className="grid gap-8 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-brand-200 md:p-8">
      <Part n={1} title={a.studentInfo}>
        {input("student_name", a.studentName, true)}
        {input("father_name", a.fatherName, true)}
        {input("date_of_birth", a.dateOfBirth, true, { type: "date" })}
        {input("nationality", a.nationality, false, { defaultValue: a.nationalityDefault, maxLength: 100 })}
        {input("b_form_no", a.bForm, true, { inputMode: "numeric", maxLength: 20, placeholder: "xxxxx-xxxxxxx-x", className: "latin" })}
        <div data-field role="radiogroup" tabIndex={-1} aria-invalid={!!errors.father_status} aria-labelledby={`${uid}father-label`} aria-required aria-describedby={errors.father_status ? errorId("father_status") : undefined}>
          <p id={`${uid}father-label`} className="mb-1 text-[0.95rem] font-semibold"><Label text={a.fatherAlive} required /></p>
          <div className="flex flex-wrap gap-3">
            {/* value Urdu mein hi database mein jati hai (purani darkhwaston jaisi) */}
            {a.fatherAliveOptions.map((o) => (
              <label key={o.value} className="flex min-h-11 min-w-24 cursor-pointer items-center gap-2 rounded-btn border border-brand-200 px-4 py-2 has-checked:border-brand-700 has-checked:bg-brand-50">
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
        {select("applying_class", a.applyingClass, classes.map((c) => ({ value: c.value, label: c[lang] })))}
        {select("test_centre", a.testCentre, centres.map((c) => ({ value: c.value, label: c[lang] })))}
      </Part>

      <Part n={2} title={a.guardianInfo}>
        <div className="field md:col-span-2 2xl:col-span-1">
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
          <label className="mt-1 flex min-h-11 cursor-pointer items-start gap-2 py-1.5">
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

      <Part n={3} title={a.paymentInfo}>
        <div className="md:col-span-full">
          <p className="flex flex-wrap items-baseline gap-x-3">
            <span>{a.feeLabel}:</span>
            <strong className="text-2xl text-brand-800">{feeText(settings.fee, lang)}</strong>
          </p>
          <p className="line-width mt-1 text-muted">{a.paymentText}</p>
          {payment}
        </div>
        {input("transaction_id", a.transactionId, false, { maxLength: 100, autoComplete: "off", className: "latin" })}
      </Part>

      <Part n={4} title={a.uploadsInfo} wide>
        <p className="line-width text-muted md:col-span-2">{a.uploadsText}</p>
        {upload("receipt", a.receipt, true)}
        {orphan && upload("death-certificate", a.deathCertificate, true)}
        {upload("photo", a.photo, true)}
        {upload("guardian-cnic", a.guardianCnicFile, false)}
      </Part>

      <Part n={5} title={a.declarationInfo}>
        <div className="md:col-span-full">
          <label className="flex min-h-11 cursor-pointer items-start gap-3 py-1.5">
            <input type="checkbox" value="yes" {...bind("declaration", true)} className={tick} />
            <span className="line-width"><Label text={a.declaration} required /></span>
          </label>
          <ErrorText id={errorId("declaration")} text={message("declaration")} />
        </div>
      </Part>

      <p className="rounded-xl bg-gold-100 p-4 text-sm ring-1 ring-gold-300"><span className="line-width block">{a.bringNote}</span></p>

      {/* Likhne ke dauran dakhla band ho jaye: jawab rehte hain, bhejna ruk jata hai */}
      <div aria-live="assertive">{closed && !sending && problem !== a.closedNow && <p className="rounded-lg bg-red-50 p-3 font-semibold text-red-700">{a.closedNow}</p>}</div>
      <div aria-live="polite">{problem && <p className="rounded-lg bg-red-50 p-3 text-red-700">{problem}</p>}</div>

      <button
        disabled={sending || closed || Object.values(docs).some((d) => d && !d.file)}
        className="rounded-btn bg-brand-700 px-8 py-3 font-bold text-white shadow-[0_8px_20px_-10px_rgba(11,79,92,0.55)] transition hover:bg-brand-800 disabled:opacity-60 sm:justify-self-start"
      >
        {sending ? text.sending : a.submit}
      </button>
    </form>
  );
}
