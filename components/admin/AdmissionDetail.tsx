"use client";

import { useId, useState, useTransition } from "react";
import { offline, useConfirm, useUnsavedWarning } from "@/components/admin/hooks";
import { StatusPill } from "@/components/admin/records";
import { Card, Notice, UrduHelp, buttonStyles } from "@/components/admin/ui";
import { formatDate, statusLabel, statuses } from "@/lib/admin/format";
import { addAdmissionNote, deleteAdmissionNote, setAdmissionStatus, type Result } from "@/lib/admin/record-actions";

export type Note = { id: number; note: string; created_at: string; author_email: string | null };

export default function AdmissionDetail({ id, status, notes }: { id: number; status: string; notes: Note[] }) {
  const uid = useId();
  const [next, setNext] = useState(status);
  const [note, setNote] = useState("");
  const [notice, setNotice] = useState<Result>({});
  const [pending, start] = useTransition();
  const [ask, dialog] = useConfirm();
  useUnsavedWarning(note.trim() !== "" || next !== status);

  const run = (job: () => Promise<Result>, done?: () => void) =>
    start(async () => {
      try {
        const r = await job();
        setNotice(r);
        if (r.ok) done?.();
      } catch {
        setNotice({ error: offline });
      }
    });

  return (
    <div className="grid content-start gap-4">
      <Notice state={notice} />
      <Card>
        <h2 className="mb-3 text-lg font-bold">Status: <StatusPill status={status} /></h2>
        <div className="field">
          <label htmlFor={`${uid}next-status`}>Change to</label>
          <select id={`${uid}next-status`} value={next} onChange={(e) => setNext(e.target.value)}>
            {!statuses.some((s) => s === status) && <option value={status}>{status}</option>}
            {statuses.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
          </select>
        </div>
        <button type="button" disabled={pending || next === status} className={`${buttonStyles.primary} mt-3`} onClick={() => run(() => setAdmissionStatus(id, next))}>Save status</button>
      </Card>
      <Card>
        <h2 className="text-lg font-bold">Private notes</h2>
        <UrduHelp>یہ نوٹ صرف اونر دیکھ سکتے ہیں۔ درخواست دینے والے کو نظر نہیں آتے۔</UrduHelp>
        <div className="field mt-2">
          <label htmlFor={`${uid}note`}>New note</label>
          <textarea id={`${uid}note`} dir="auto" rows={3} maxLength={4000} value={note} onChange={(e) => setNote(e.target.value)} />
        </div>
        <button type="button" disabled={pending || !note.trim()} className={`${buttonStyles.primary} mt-3`} onClick={() => run(() => addAdmissionNote(id, note), () => setNote(""))}>Add note</button>
        <ul className="mt-4 grid gap-3">
          {notes.map((n) => (
            <li key={n.id} className="rounded-lg bg-mint p-3">
              <p className="break-words whitespace-pre-wrap" dir="auto">{n.note}</p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
                <span className="break-all">{n.author_email} · {formatDate(n.created_at)}</span>
                <button
                  type="button"
                  disabled={pending}
                  className="font-semibold text-red-700 underline"
                  onClick={async () => {
                    if (await ask({ title: "Delete this note?", text: "This cannot be undone.", yes: "Delete", danger: true })) run(() => deleteAdmissionNote(n.id));
                  }}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
          {notes.length === 0 && <li className="text-sm text-muted">No notes yet.</li>}
        </ul>
      </Card>
      {dialog}
    </div>
  );
}
