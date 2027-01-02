"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { fatherAliveValue, motherDeceasedValue, type DocumentKind } from "@/lib/admission";
import { dayText } from "@/lib/admission-settings";
import type { Content } from "@/lib/content";
import { affidavit } from "@/lib/content/shared";
import { dirOf, type Lang } from "@/lib/i18n";

// Bhara hua dakhla form (A4). Tarteeb public/forms/admission-form.pdf wali hai.
// Data sirf browser ki memory mein rehta hai: na URL mein, na localStorage mein, na log mein.
// CSS: globals.css mein "print-sheet".

// Khali jawab ki jagah "—" chhapta hai. Khali lakeer sirf haath se likhne wali jagah par hai (<Line blank>).
export type PrintData = {
  tracking: string;
  submitted: string; // YYYY-MM-DD
  studentName: string;
  fatherName: string;
  fatherCnic?: string | null;
  gender?: string | null;
  birth: string | null;
  religion?: string | null;
  nationality?: string | null;
  bForm?: string | null;
  fatherStatus: string | null;
  motherStatus?: string | null;
  fatherDeath?: string | null;
  motherDeath?: string | null;
  className: string;
  lastClass?: string | null;
  previousSchool?: string | null;
  guardianName: string | null;
  relation: string | null;
  cnic?: string | null;
  phone: string | null;
  address: string | null;
  centre: string;
  testDate?: string | null;
  whatsapp?: string | null;
  fee?: string;
  transaction?: string | null;
  uploaded: DocumentKind[];
  declared: boolean;
  extra?: [string, string][]; // purane form ke khane
};
export type PrintSetup = { lang: Lang; name: string; logo: string; text: Content["forms"]["admissionPrint"]; documents: readonly string[]; kinds: Record<DocumentKind, string> };

const dash = "—";

// blank = dastkhat, mohar, tareekh ya dafter ke liye khali lakeer
function Line({ label, children, wide, blank }: { label: string; children?: ReactNode; wide?: boolean; blank?: boolean }) {
  return (
    <div className={`ps-row ${wide ? "ps-wide" : ""}`}>
      <span className="ps-label">{label}:</span>
      <span className="ps-value">{blank ? null : <bdi>{children || dash}</bdi>}</span>
    </div>
  );
}
function Tick({ on, label }: { on?: boolean; label: string }) {
  return <span className="ps-tick"><span className="ps-box">{on ? "✓" : ""}</span> {label}</span>;
}
function Choice({ label, children, wide }: { label: string; children: ReactNode; wide?: boolean }) {
  return <div className={`ps-row ${wide ? "ps-wide" : ""}`}><span className="ps-label">{label}:</span><span className="ps-ticks">{children}</span></div>;
}
const Latin = ({ children }: { children?: string | null }) => (children ? <span className="latin">{children}</span> : dash);
const Part = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="ps-part"><h2>{title}</h2><div className="ps-grid">{children}</div></section>
);

// Agar panne alag ho jayen to pata chale kis ka form hai
const PageTop = ({ data, text }: { data: PrintData; text: PrintSetup["text"] }) => (
  <p className="ps-top"><bdi>{data.studentName}</bdi><span>{text.tracking}: <b className="latin">{data.tracking}</b></span></p>
);

function Sheet({ data, setup, photo }: { data: PrintData; setup: PrintSetup; photo?: string }) {
  const { lang, text: t } = setup;
  const day = (d?: string | null) => (d ? dayText(d, lang) : null);
  const relation = data.relation === "Father" ? t.relationFather : data.relation;
  const alive = data.fatherStatus === fatherAliveValue;
  const motherDied = data.motherStatus === motherDeceasedValue;
  const blanks: Record<string, string> = { student: data.studentName, father: data.fatherName, address: data.address || dash };
  const deathCertificate = data.uploaded.includes("death-certificate");
  return (
    <>
      <header className="ps-header">
        {/* eslint-disable-next-line @next/next/no-img-element -- print: tasveer asal halat mein foran chahiye */}
        <img src={setup.logo} alt="" className="ps-logo" />
        <div className="ps-name">
          <p className="ps-org">{setup.name}</p>
          <p>{t.place}</p>
          <h1>{t.title}</h1>
          <p>{t.tracking}: <b className="latin">{data.tracking}</b></p>
          <p className="ps-small">{t.submitted}: {day(data.submitted)}</p>
        </div>
        <div className="ps-photo">
          {/* eslint-disable-next-line @next/next/no-img-element -- blob: sirf browser ki memory mein */}
          {photo ? <img src={photo} alt="" /> : <span>{t.photoBox}</span>}
        </div>
      </header>

      <Part title={t.student}>
        <Line wide label={t.fullName}>{data.studentName}</Line>
        <Line wide label={t.fatherName}>{data.fatherName}</Line>
        <Line label={t.fatherCnic}><Latin>{data.fatherCnic}</Latin></Line>
        <Line label={t.gender}>{data.gender}</Line>
        <Line label={t.birth}>{day(data.birth)}</Line>
        <Line label={t.religion}>{data.religion}</Line>
        <Line label={t.nationality}>{data.nationality}</Line>
        <Line label={t.bForm}><Latin>{data.bForm}</Latin></Line>
      </Part>
      <Part title={t.orphan}>
        <Choice label={t.father}><Tick on={alive} label={t.alive} /><Tick on={!!data.fatherStatus && !alive} label={t.deceased} /></Choice>
        <Choice label={t.mother}><Tick on={!!data.motherStatus && !motherDied} label={t.alive} /><Tick on={motherDied} label={t.deceased} /></Choice>
        <Line wide label={t.fatherDeath}>{day(data.fatherDeath)}</Line>
        <Line wide label={t.motherDeath}>{day(data.motherDeath)}</Line>
        {/* Walid hayat hon (ya maloom na ho) to ye sawal lagu nahi: dash */}
        {deathCertificate || (data.fatherStatus && !alive) ? (
          <Choice wide label={t.supporting}><Tick on={deathCertificate} label={t.yes} /><Tick on={!deathCertificate} label={t.no} /></Choice>
        ) : (
          <Line wide label={t.supporting} />
        )}
      </Part>
      <Part title={t.academic}>
        <Line label={t.applyingClass}>{data.className}</Line>
        <Line label={t.lastClass}>{data.lastClass}</Line>
        <Line wide label={t.previousSchool}>{data.previousSchool}</Line>
      </Part>
      <Part title={t.guardian}>
        <Line wide label={t.guardianName}>{data.guardianName}</Line>
        <Line label={t.relation}>{relation}</Line>
        <Line label={t.phone}><Latin>{data.phone}</Latin></Line>
        <Line wide label={t.cnic}><Latin>{data.cnic}</Latin></Line>
        <Line wide label={t.address}>{data.address}</Line>
      </Part>
      <Part title={t.test}>
        <Line label={t.centre}>{data.centre}</Line>
        <Line label={t.whatsapp}><Latin>{data.whatsapp}</Latin></Line>
        {data.testDate && <Line label={t.testDate}>{day(data.testDate)}</Line>}
        {data.fee && <Line label={t.fee}>{data.fee}</Line>}
        <Line wide label={t.transaction}><Latin>{data.transaction}</Latin></Line>
        <Line wide label={t.uploaded}>{data.uploaded.map((k) => setup.kinds[k]).join(lang === "ur" ? "، " : ", ")}</Line>
        <Choice wide label={t.declared}><Tick on={data.declared} label={t.yes} /></Choice>
        {data.extra?.map(([k, v]) => <Line key={k} wide label={k}>{v}</Line>)}
      </Part>
      <p className="ps-note">{t.instruction}</p>

      {/* Halaf nama: Urdu printout mein bhi angrezi, jab tak client tarjuma manzoor na kare */}
      <div className="ps-page">
        <PageTop data={data} text={t} />
        <section lang="en" dir="ltr" className="ps-affidavit">
          <h2>{affidavit.title}</h2>
          <p>
            {affidavit.opening.split(/\{(\w+)\}/).map((part, i) => <Fragment key={i}>{i % 2 ? <bdi className="ps-fill">{blanks[part]}</bdi> : part}</Fragment>)}
          </p>
          <p>{affidavit.declare}</p>
          <ol>{affidavit.points.map((p) => <li key={p}>{p}</li>)}</ol>
          <p>{affidavit.closing}</p>
          <div className="ps-sign">
            <Line blank label={affidavit.studentSignature} />
            <Line label={affidavit.name}>{data.studentName}</Line>
            <Line blank label={affidavit.date} />
            <Line blank label={affidavit.guardianSignature} />
            <Line label={affidavit.cnic}><Latin>{data.cnic}</Latin></Line>
            <Line blank label={affidavit.witnessSignature} />
          </div>
        </section>
      </div>

      <div className="ps-page">
        <PageTop data={data} text={t} />
        <section className="ps-office">
          <h2>{t.office}</h2>
          <Line blank label={t.admissionNo} />
          <Line blank label={t.classAssigned} />
          <Line blank label={t.admissionDate} />
          <Line blank label={t.remarks} />
          <Line blank label={t.signature} />
          <p className="ps-stamp">{t.schoolStamp}</p>
        </section>
        <section className="ps-office">
          <h2>{t.documents}</h2>
          <ol className="ps-documents">{setup.documents.map((d) => <li key={d}><span>{d}</span><span className="ps-box" /></li>)}</ol>
        </section>
        <section className="ps-copy">
          <h2>{t.copy}</h2>
          <p className="ps-center"><b>{setup.name}</b> · {t.tracking}: <b className="latin">{data.tracking}</b></p>
          <div className="ps-grid">
            <Line wide label={t.studentName}>{data.studentName}</Line>
            <Line wide label={t.fatherName}>{data.fatherName}</Line>
            <Line label={t.copyClass}>{data.className}</Line>
            <Line blank label={t.regNo} />
            <Line blank label={t.date} />
            <Line blank label={t.signature} />
          </div>
          <p className="ps-stamp">{t.stamp}</p>
        </section>
      </div>
    </>
  );
}

// Chhapne wala form. Screen par nazar nahi aata; print mein sirf yehi chhapta hai.
// onReady: fonts aur tasveerein aa chuki hain.
export function PrintSheet({ data, setup, photo, onReady }: { data: PrintData; setup: PrintSetup; photo?: string; onReady?: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const ready = useRef(onReady);
  useEffect(() => {
    const root = document.documentElement;
    root.toggleAttribute("data-print-form", true);
    let live = true;
    void waitFor(box.current).then(() => live && ready.current?.());
    return () => {
      live = false;
      root.removeAttribute("data-print-form");
    };
  }, []);
  return createPortal(
    <div ref={box} lang={setup.lang} dir={dirOf(setup.lang)} aria-hidden className="print-sheet"><Sheet data={data} setup={setup} photo={photo} /></div>,
    document.body,
  );
}

async function waitFor(box: HTMLElement | null) {
  const all = Promise.all([document.fonts.ready, ...Array.from(box?.querySelectorAll("img") ?? [], (i) => i.decode().catch(() => {}))]);
  await Promise.race([all, new Promise((r) => setTimeout(r, 5000))]); // kharab internet par bhi print khule
}

// Kamyabi wale safhe ka bara button. Form pehle se tayyar hota hai, is liye print foran khulta hai.
export function PrintCard({ data, setup, photo }: { data: PrintData; setup: PrintSetup; photo?: string }) {
  const { text } = setup;
  const [printed, setPrinted] = useState(false);
  // Print kiye baghair tab band karein to browser poochta hai
  useEffect(() => {
    if (printed) return;
    const stop = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", stop);
    return () => window.removeEventListener("beforeunload", stop);
  }, [printed]);
  return (
    <div className="rounded-2xl border-2 border-brand-700 bg-white p-6 text-center md:p-8">
      <p className="text-lg font-bold text-brand-900">{text.instruction}</p>
      <button
        type="button"
        className="mt-5 w-full rounded-btn bg-brand-700 px-8 py-4 text-xl font-bold text-white transition hover:bg-brand-800 sm:w-auto"
        onClick={() => {
          setPrinted(true);
          window.print();
        }}
      >
        {text.button}
      </button>
      <p className="mt-4">{text.pdfHelp}</p>
      <p className="mt-4 rounded-xl bg-gold-100 p-4 font-semibold ring-1 ring-gold-300">{text.warning}</p>
      <p className="mt-3 text-sm text-muted">{text.blocked}</p>
      <PrintSheet data={data} setup={setup} photo={photo} />
    </div>
  );
}

