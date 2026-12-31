"use client";

// Dakhle, atiyat aur paigham ki teeno fehristein
import Link from "next/link";
import { useId, useState, type ReactNode } from "react";
import { offline, useRecords } from "@/components/admin/hooks";
import { Card, Notice, UrduHelp, buttonStyles } from "@/components/admin/ui";
import { applyClasses, testCentres } from "@/lib/admission";
import { formatDate, pageSize, statusLabel, statuses } from "@/lib/admin/format";
import {
  exportCsv, searchAdmissions, searchDonations, searchMessages, setDonationVerified, setMessageState,
  type AdmissionRow, type DonationRow, type Filters, type MessageRow, type Result,
} from "@/lib/admin/record-actions";

const statusColors: Record<string, string> = {
  Pending: "bg-gold-100 text-ink ring-gold-300",
  Waiting: "bg-brand-50 text-brand-900 ring-brand-200",
  Approved: "bg-green-50 text-green-900 ring-green-300",
  Rejected: "bg-red-50 text-red-900 ring-red-200",
};
export function StatusPill({ status }: { status: string }) {
  return <span className={`inline-block rounded-full px-3 py-0.5 text-sm font-semibold whitespace-nowrap ring-1 ${statusColors[status] ?? "bg-gray-100 text-ink ring-gray-300"}`}>{statusLabel(status)}</span>;
}

// Next.js pichhle safhe chhupa kar browser mein rakhta hai, is liye har khane ki id alag (useId) honi chahiye
function Search({ value, onChange, label }: { value?: string; onChange: (v: string) => void; label: string }) {
  const id = useId();
  return <div className="field"><label htmlFor={id}>Search</label><input id={id} type="search" autoComplete="off" placeholder={label} value={value ?? ""} onChange={(e) => onChange(e.target.value)} /></div>;
}
function Dates({ filters, change }: { filters: Filters; change: (f: Partial<Filters>) => void }) {
  const id = useId();
  return (
    <>
      <div className="field"><label htmlFor={`${id}from`}>From</label><input id={`${id}from`} type="date" value={filters.from ?? ""} onChange={(e) => change({ from: e.target.value })} /></div>
      <div className="field"><label htmlFor={`${id}to`}>To</label><input id={`${id}to`} type="date" value={filters.to ?? ""} onChange={(e) => change({ to: e.target.value })} /></div>
    </>
  );
}

// Loading, khali, ghalti aur "agla safha": teeno fehriston mein ek jaisa
function Results<T>({ list, empty, children }: { list: ReturnType<typeof useRecords<Filters, T>>; empty: string; children: (rows: T[]) => ReactNode }) {
  const { result, state, filters, change, reload } = list;
  const page = filters.page ?? 0;
  const pages = Math.ceil((result?.total ?? 0) / pageSize);
  if (state === "error") {
    return (
      <Card>
        <p>{offline}</p>
        <button type="button" className={`${buttonStyles.outline} mt-3`} onClick={reload}>Try again</button>
      </Card>
    );
  }
  if (!result) return <p role="status" className="p-6 text-muted">Loading…</p>;
  return (
    <div aria-busy={state === "loading"} className={state === "loading" ? "opacity-60" : ""}>
      <p role="status" className="mb-3 text-sm text-muted">{result.total} found</p>
      {result.rows.length === 0 ? <Card><p className="text-center text-muted">{empty}</p></Card> : children(result.rows)}
      {pages > 1 && (
        <div className="mt-4 flex items-center justify-center gap-3">
          <button type="button" disabled={page === 0} className={buttonStyles.outline} onClick={() => change({ page: page - 1 })}>Previous</button>
          <span className="text-sm">Page {page + 1} of {pages}</span>
          <button type="button" disabled={page + 1 >= pages} className={buttonStyles.outline} onClick={() => change({ page: page + 1 })}>Next</button>
        </div>
      )}
    </div>
  );
}

function ExportButton({ kind, filters }: { kind: "admissions" | "donations"; filters: Filters }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function run() {
    setBusy(true);
    setError("");
    try {
      const r = await exportCsv(kind, filters);
      if (!r.csv) return setError(r.error ?? offline);
      const url = URL.createObjectURL(new Blob([r.csv], { type: "text/csv;charset=utf-8" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `${kind}-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch {
      setError(offline);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="mb-4">
      <button type="button" disabled={busy} className={buttonStyles.outline} onClick={run}>{busy ? "Preparing…" : "Download as CSV (Excel)"}</button>
      <span className="ms-3 text-sm text-muted">Includes everything that matches the filters. Keep the file private.</span>
      <Notice state={{ error }} />
    </div>
  );
}

export function AdmissionsList() {
  const id = useId();
  const list = useRecords<Filters, AdmissionRow>(searchAdmissions, {});
  const { filters, change } = list;
  return (
    <>
      <Card className="mb-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Search label="Name, phone or tracking number" value={filters.query} onChange={(query) => change({ query })} />
        <div className="field">
          <label htmlFor={`${id}status`}>Status</label>
          <select id={`${id}status`} value={filters.status ?? ""} onChange={(e) => change({ status: e.target.value })}>
            <option value="">All</option>
            {statuses.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor={`${id}class`}>Class applying for</label>
          <select id={`${id}class`} value={filters.applyClass ?? ""} onChange={(e) => change({ applyClass: e.target.value })}>
            <option value="">All</option>
            {applyClasses.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor={`${id}centre`}>Test centre</label>
          <select id={`${id}centre`} value={filters.centre ?? ""} onChange={(e) => change({ centre: e.target.value })}>
            <option value="">All</option>
            {testCentres.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <Dates filters={filters} change={change} />
      </Card>
      <ExportButton kind="admissions" filters={filters} />
      <Results list={list} empty="No applications match these filters.">
        {(rows) => (
          <ul className="grid gap-3">
            {rows.map((r) => (
              <li key={r.id}>
                <Link href={`/admin/admissions/${r.id}`} prefetch={false} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-200 bg-white p-4 transition hover:border-brand-700">
                  <div className="min-w-0">
                    <p className="font-bold break-words" dir="auto">{r.student_name}</p>
                    <p className="text-sm text-muted">Father: <bdi>{r.father_name}</bdi> · <bdi className="latin">{r.guardian_phone}</bdi></p>
                    <p className="text-sm text-muted">{r.tracking_no} · {formatDate(r.created_at)}</p>
                    {r.applying_class && <p className="text-sm text-muted">Class {r.applying_class} · {r.test_centre}</p>}
                  </div>
                  <StatusPill status={r.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Results>
    </>
  );
}

function Details({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
      {rows.filter(([, v]) => v !== null && v !== "" && v !== undefined).map(([k, v]) => (
        <div key={k} className="min-w-0"><dt className="inline font-semibold">{k}: </dt><dd className="inline break-words"><bdi>{v}</bdi></dd></div>
      ))}
    </dl>
  );
}

// Button dabane par server action, phir fehrist taza
function useRowAction(reload: () => void) {
  const [notice, setNotice] = useState<Result>({});
  const [busy, setBusy] = useState<number | null>(null);
  const run = async (id: number, job: () => Promise<Result>) => {
    setBusy(id);
    try {
      const r = await job();
      setNotice(r);
      if (r.ok) reload();
    } catch {
      setNotice({ error: offline });
    } finally {
      setBusy(null);
    }
  };
  return { notice, busy, run };
}

export function DonationsList({ types }: { types: { value: string; label: string }[] }) {
  const id = useId();
  const list = useRecords<Filters, DonationRow>(searchDonations, {});
  const { filters, change } = list;
  const { notice, busy, run } = useRowAction(list.reload);
  return (
    <>
      <Card className="mb-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Search label="Name, phone or transaction ID" value={filters.query} onChange={(query) => change({ query })} />
        <div className="field">
          <label htmlFor={`${id}verified`}>Verified</label>
          <select id={`${id}verified`} value={filters.verified ?? ""} onChange={(e) => change({ verified: e.target.value })}>
            <option value="">All</option><option value="no">Not verified</option><option value="yes">Verified</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor={`${id}type`}>Type</label>
          <select id={`${id}type`} value={filters.type ?? ""} onChange={(e) => change({ type: e.target.value })}>
            <option value="">All</option>
            {types.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </div>
        <Dates filters={filters} change={change} />
      </Card>
      <ExportButton kind="donations" filters={filters} />
      <Notice state={notice} />
      <Results list={list} empty="No donations match these filters.">
        {(rows) => (
          <ul className="grid gap-3">
            {rows.map((r) => (
              <li key={r.id} className="rounded-2xl border border-brand-200 bg-white p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-bold break-words" dir="auto">{r.donor_name}</p>
                    <p className="text-lg font-bold text-brand-800">{r.amount === null ? "Amount not given" : `Rs ${Number(r.amount).toLocaleString("en-PK")}`}</p>
                    <p className="text-sm text-muted">{formatDate(r.created_at)}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-3 py-0.5 text-sm font-semibold ring-1 ${r.verified ? statusColors.Approved : statusColors.Pending}`}>{r.verified ? "Verified" : "Not verified"}</span>
                    <button type="button" disabled={busy === r.id} className={r.verified ? buttonStyles.outline : buttonStyles.primary} onClick={() => run(r.id, () => setDonationVerified(r.id, !r.verified))}>
                      {r.verified ? "Mark as not verified" : "Mark as verified"}
                    </button>
                  </div>
                </div>
                <Details rows={[["Type", types.find((t) => t.value === r.donation_type)?.label ?? r.donation_type], ["Method", r.method], ["Transaction ID", r.reference], ["Phone", r.phone], ["Email", r.email], ["City", r.city]]} />
                {r.message && <p className="mt-2 rounded-lg bg-mint p-3 break-words whitespace-pre-wrap" dir="auto">{r.message}</p>}
              </li>
            ))}
          </ul>
        )}
      </Results>
    </>
  );
}

export function MessagesList({ kinds }: { kinds: { value: string; label: string }[] }) {
  const list = useRecords<Filters, MessageRow>(searchMessages, { view: "inbox" });
  const { filters, change } = list;
  const { notice, busy, run } = useRowAction(list.reload);
  const views = [["inbox", "Inbox"], ["unread", "Unread"], ["archived", "Archive"]];
  return (
    <>
      <Card className="mb-4 grid gap-4 sm:grid-cols-2">
        <Search label="Name, phone or words in the message" value={filters.query} onChange={(query) => change({ query })} />
        <div role="group" aria-label="Show" className="flex flex-wrap items-end gap-2">
          {views.map(([v, label]) => (
            <button key={v} type="button" aria-pressed={filters.view === v} className={filters.view === v ? buttonStyles.primary : buttonStyles.outline} onClick={() => change({ view: v })}>{label}</button>
          ))}
        </div>
      </Card>
      <Notice state={notice} />
      <Results list={list} empty="No messages here.">
        {(rows) => (
          <ul className="grid gap-3">
            {rows.map((r) => (
              <li key={r.id} className={`rounded-2xl border bg-white p-4 ${r.read_at ? "border-brand-200" : "border-s-8 border-brand-700"}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-bold break-words" dir="auto">{r.name}{!r.read_at && <span className="ms-2 rounded-full bg-brand-700 px-2 py-0.5 text-xs text-white">New</span>}</p>
                    <p className="text-sm text-muted">{kinds.find((k) => k.value === r.kind)?.label ?? r.kind} · {formatDate(r.created_at)}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" disabled={busy === r.id} className={buttonStyles.outline} onClick={() => run(r.id, () => setMessageState(r.id, r.read_at ? "unread" : "read"))}>{r.read_at ? "Mark as unread" : "Mark as read"}</button>
                    <button type="button" disabled={busy === r.id} className={buttonStyles.outline} onClick={() => run(r.id, () => setMessageState(r.id, r.archived_at ? "restore" : "archive"))}>{r.archived_at ? "Move to inbox" : "Archive"}</button>
                  </div>
                </div>
                <p className="mt-3 break-words whitespace-pre-wrap" dir="auto">{r.message}</p>
                <Details rows={[["Phone", r.phone], ["Email", r.email]]} />
              </li>
            ))}
          </ul>
        )}
      </Results>
      <UrduHelp className="mt-4">پیغام پڑھ لیں تو “Mark as read” دبائیں۔ کام مکمل ہو جائے تو “Archive” کر دیں، پیغام مٹتا نہیں ہے۔</UrduHelp>
    </>
  );
}
