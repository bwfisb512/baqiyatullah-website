"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useAdmission } from "@/components/AdmissionLive";
import { PrintCard, type PrintData, type PrintSetup } from "@/components/AdmissionPrint";
import { useHideDonateBar } from "@/components/DonateBar";
import { Icon, Ltr } from "@/components/ui";
import {
  cnicText, documentKinds, fatherAliveValue, fatherDeceasedValue, motherDeceasedValue, plainDigits, submitOnce,
  type DocumentKind, type Submission,
} from "@/lib/admission";
import { toPrintData } from "@/lib/admission-print";
import { dayText, feeText, toInput } from "@/lib/admission-settings";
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

// Walid hayat hon to teeno khali reh sakte hain. Ek bhi bhara ho to teeno zaroori.
const guardianFields = ["guardian_name", "guardian_relation", "guardian_cnic"];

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
// n = hisse ka number. wide = sirf do column (walidain, documents): baqi hisson mein bari screen par teen.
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
  const [mother, setMother] = useState("");
  const [otherGuardian, setOtherGuardian] = useState(false); // sarparast ke khanon mein kuch likha hai
  const [sameNumber, setSameNumber] = useState(false);
  const [docs, setDocs] = useState<Docs>({});
  const [done, setDone] = useState<{ data: PrintData; photo?: string; demo: boolean } | null>(null);

  const orphan = father === fatherDeceasedValue;
  const needGuardian = orphan || otherGuardian;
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

  const clearErrors = (names: string[]) => setErrors((old) => Object.fromEntries(Object.entries(old).filter(([k]) => !names.includes(k))));

  // Likhne ke dauran: sarparast ke teeno khane zaroori hue ya nahi
  function onInput(event: React.FormEvent<HTMLFormElement>) {
    start();
    if (!guardianFields.includes((event.target as HTMLInputElement).name)) return;
    const f = new FormData(event.currentTarget);
    const some = guardianFields.some((k) => String(f.get(k) ?? "").trim());
    setOtherGuardian(some);
    if (!some && !orphan) clearErrors(guardianFields);
  }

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

  function check(el: HTMLFormElement) {
    const f = new FormData(el);
    const get = (k: string) => String(f.get(k) ?? "").trim();
    const e: Errors = {};
    for (const k of ["student_name", "father_name", "religion", "last_class", "address"]) if (!get(k)) e[k] = "required";
    if (!get("gender")) e.gender = "choose";
    if (!mother) e.mother_status = "choose";

    const guardian = get("guardian_name");
    const relation = get("guardian_relation");
    const guardianCnic = plainDigits(get("guardian_cnic"));
    const fatherCnic = plainDigits(get("father_cnic"));
    const cnicOk = (v: string) => /^\d{13}$/.test(v);
    const guardianGiven = !!(guardian || relation || get("guardian_cnic"));
    if (orphan || guardianGiven) {
      if (!guardian) e.guardian_name = "required";
      if (!relation) e.guardian_relation = "required";
      if (!get("guardian_cnic")) e.guardian_cnic = "required";
      else if (!cnicOk(guardianCnic)) e.guardian_cnic = "cnic";
    }
    // Walid hayat na hon to CNIC ikhtiyari, magar likha ho to poora ho
    if (get("father_cnic") ? !cnicOk(fatherCnic) : !orphan) e.father_cnic = get("father_cnic") ? "cnic" : "required";

    // Wafat ki tareekh ikhtiyari hai. Aadhi likhi hui tareekh ko browser khali batata hai (badInput).
    const today = toInput(new Date().toISOString()).slice(0, 10);
    for (const k of ["father_death_date", "mother_death_date"]) {
      const field = el.elements.namedItem(k);
      if (field instanceof HTMLInputElement && (field.validity.badInput || (field.value && (field.value > today || field.value < "1900")))) e[k] = "deathDate";
    }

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

    const row = {
      student_name: get("student_name"),
      father_name: get("father_name"),
      father_cnic: cnicText(fatherCnic) || null,
      gender: get("gender"),
      date_of_birth: birth,
      religion: get("religion"),
      nationality: get("nationality") || null,
      b_form_no: cnicText(bForm),
      father_status: father,
      father_death_date: get("father_death_date") || null, // khana sirf wafat par nazar aata hai
      mother_status: mother,
      mother_death_date: get("mother_death_date") || null,
      applying_class: get("applying_class"),
      last_class: get("last_class"),
      previous_school: get("previous_school") || null,
      test_centre: get("test_centre"),
      // Database mein guardian_name zaroori hai: walid hayat hon aur khana khali ho to walid hi sarparast
      guardian_name: guardian || get("father_name"),
      guardian_relation: guardian ? relation : "Father",
      guardian_cnic: cnicText(guardian ? guardianCnic : fatherCnic) || null,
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
    const { errors: found, row } = check(event.currentTarget);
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
          ...toPrintData(
            row,
            { tracking: sent.submission.tracking, submitted: toInput(new Date().toISOString()).slice(0, 10), uploaded: kinds },
            { lang, settings, genders: a.genderOptions },
          ),
          testDate: settings.testDate,
          fee: feeText(settings.fee, lang),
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
  const bind = (name: string, required = false, help?: string) => ({
    id: uid + name,
    name,
    "aria-required": required || undefined,
    "aria-invalid": !!errors[name],
    "aria-describedby": [help && `${uid}${name}-help`, errors[name] && errorId(name)].filter(Boolean).join(" ") || undefined,
    onChange: () => errors[name] && setError(name),
  });
  const input = (name: string, label: string, required: boolean, props: React.InputHTMLAttributes<HTMLInputElement> = {}, span = "", help?: string) => (
    <div className={`field ${span}`}>
      <label htmlFor={uid + name}><Label text={label} required={required} /></label>
      <input {...bind(name, required, help)} maxLength={200} {...props} />
      {help && <p id={`${uid}${name}-help`} className="mt-1 text-sm text-muted">{help}</p>}
      <ErrorText id={errorId(name)} text={message(name)} />
    </div>
  );
  const cnicProps = { inputMode: "numeric", maxLength: 25, placeholder: "xxxxx-xxxxxxx-x", autoComplete: "off", className: "latin" } as const;
  // Do jawab wala sawal. value database mein jati hai, label sirf nazar aata hai.
  const radios = (name: string, label: string, options: readonly { value: string; label: string }[], pick?: (value: string) => void) => (
    <div data-field role="radiogroup" tabIndex={-1} aria-invalid={!!errors[name]} aria-labelledby={`${uid}${name}-label`} aria-required aria-describedby={errors[name] ? errorId(name) : undefined}>
      <p id={`${uid}${name}-label`} className="mb-1 text-[0.95rem] font-semibold"><Label text={label} required /></p>
      <div className="flex flex-wrap gap-3">
        {options.map((o) => (
          <label key={o.value} className="flex min-h-11 min-w-24 cursor-pointer items-center gap-2 rounded-btn border border-brand-200 px-4 py-2 has-checked:border-brand-700 has-checked:bg-brand-50">
            <input
              type="radio"
              name={name}
              value={o.value}
              className="h-4 w-4 accent-brand-700"
              onChange={() => {
                setError(name);
                pick?.(o.value);
              }}
            />
            {o.label}
          </label>
        ))}
      </div>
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
    <form ref={form} noValidate onSubmit={onSubmit} onInput={onInput} aria-busy={sending} className="grid gap-8 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-brand-200 md:p-8">
      <Part n={1} title={a.studentInfo}>
        {input("student_name", a.studentName, true)}
        {input("father_name", a.fatherName, true)}
        {input("father_cnic", a.fatherCnic, !orphan, cnicProps, "", a.fatherCnicHelp)}
        {radios("gender", a.gender, a.genderOptions)}
        {input("date_of_birth", a.dateOfBirth, true, { type: "date" })}
        {input("religion", a.religion, true, { maxLength: 100 })}
        {input("nationality", a.nationality, false, { defaultValue: a.nationalityDefault, maxLength: 100 })}
        {input("b_form_no", a.bForm, true, { inputMode: "numeric", maxLength: 20, placeholder: "xxxxx-xxxxxxx-x", className: "latin" })}
      </Part>

      {/* Har walid / walida ka sawal aur us ki tareekh ek hi column mein */}
      <Part n={2} title={a.parentsInfo} wide>
        <div className="grid content-start gap-5">
          {/* value Urdu mein hi database mein jati hai (purani darkhwaston jaisi) */}
          {radios("father_status", a.fatherAlive, a.fatherAliveOptions, (value) => {
            setFather(value);
            if (value === fatherAliveValue) {
              clearErrors(["father_death_date", "death-certificate", ...(otherGuardian ? [] : guardianFields)]);
              setDoc("death-certificate", undefined);
            } else if (errors.father_cnic === "required") setError("father_cnic");
          })}
          {orphan && input("father_death_date", a.fatherDeath, false, { type: "date" })}
        </div>
        <div className="grid content-start gap-5">
          {radios("mother_status", a.motherAlive, a.motherAliveOptions, (value) => {
            setMother(value);
            setError("mother_death_date");
          })}
          {mother === motherDeceasedValue && input("mother_death_date", a.motherDeath, false, { type: "date" })}
        </div>
      </Part>

      <Part n={3} title={a.educationInfo}>
        {select("applying_class", a.applyingClass, classes.map((c) => ({ value: c.value, label: c[lang] })))}
        {input("last_class", a.lastClass, true, { maxLength: 100 })}
        {input("previous_school", a.previousSchool, false)}
        {select("test_centre", a.testCentre, centres.map((c) => ({ value: c.value, label: c[lang] })))}
      </Part>

      <Part n={4} title={a.guardianInfo}>
        {input("guardian_name", a.guardianName, needGuardian, {}, "md:col-span-2 2xl:col-span-1", a.guardianHelp)}
        {input("guardian_relation", a.guardianRelation, needGuardian, { maxLength: 100 })}
        {input("guardian_cnic", a.guardianCnic, needGuardian, cnicProps)}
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
        {input("address", a.address, true, { maxLength: 500 }, "md:col-span-full")}
      </Part>

      <Part n={5} title={a.paymentInfo}>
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

      <Part n={6} title={a.uploadsInfo} wide>
        <p className="line-width text-muted md:col-span-2">{a.uploadsText}</p>
        {!orphan && <p className="line-width text-muted md:col-span-2">{a.deathCertificateNote}</p>}
        {upload("receipt", a.receipt, true)}
        {orphan && upload("death-certificate", a.deathCertificate, true)}
        {upload("photo", a.photo, true)}
        {upload("guardian-cnic", a.guardianCnicFile, false)}
      </Part>

      <Part n={7} title={a.declarationInfo}>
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
