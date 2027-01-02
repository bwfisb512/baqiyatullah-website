"use server";
// Dakhle, atiyat aur paigham: sirf owner. Yahan bachon ka zaati data hai:
// na cache hota hai, na console mein likha jata hai, na URL mein aata hai (talash bhi POST se).
import { refresh } from "next/cache";
import { documentKinds, documentsBucket, type DocumentKind } from "@/lib/admission";
import { requireAdmin } from "./auth";
import { toCsv } from "./csv";
import { pageSize, statuses } from "./format";
import { adminClient } from "./session";

export type Result = { ok?: string; error?: string };
export type Filters = { query?: string; status?: string; verified?: string; type?: string; view?: string; applyClass?: string; centre?: string; from?: string; to?: string; page?: number };
export type Page<T> = { rows: T[]; total: number };

export type AdmissionRow = { id: number; created_at: string; tracking_no: string; student_name: string; father_name: string; guardian_phone: string; status: string; applying_class: string | null; test_centre: string | null };
export type DonationRow = {
  id: number; created_at: string; donor_name: string; phone: string; email: string | null; city: string | null; donation_type: string;
  amount: number | null; method: string | null; reference: string | null; message: string | null; verified: boolean;
};
export type MessageRow = {
  id: number; created_at: string; name: string; phone: string | null; email: string | null; kind: string; message: string; read_at: string | null; archived_at: string | null;
};

const failed = "Something went wrong. Please try again.";
const str = (v: unknown, max = 100) => (typeof v === "string" ? v.slice(0, max) : "");
const day = (v: unknown) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) ? v : null);
const goodId = (v: unknown): v is number => typeof v === "number" && Number.isSafeInteger(v) && v > 0;
const offset = (f: Filters) => (Number.isSafeInteger(f?.page) && f.page! > 0 ? Math.min(f.page!, 100000) * pageSize : 0);

const admissionArgs = (f: Filters) => ({
  p_query: str(f?.query),
  p_status: str(f?.status) || null,
  p_class: str(f?.applyClass) || null,
  p_centre: str(f?.centre) || null,
  p_from: day(f?.from),
  p_to: day(f?.to),
});
const donationArgs = (f: Filters) => ({
  p_query: str(f?.query),
  p_verified: f?.verified === "yes" ? true : f?.verified === "no" ? false : null,
  p_type: str(f?.type) || null,
  p_from: day(f?.from),
  p_to: day(f?.to),
});

export async function searchAdmissions(f: Filters): Promise<Page<AdmissionRow>> {
  await requireAdmin("owner");
  const db = await adminClient();
  const { data, error } = await db.rpc("search_admission_forms", { ...admissionArgs(f), p_limit: pageSize, p_offset: offset(f) });
  if (error) throw new Error(`search_admission_forms ${error.code}`);
  // Fehrist mein sirf zaroori khane jate hain (CNIC, pata waghera nahi)
  const rows = (data.rows as AdmissionRow[]).map(({ id, created_at, tracking_no, student_name, father_name, guardian_phone, status, applying_class, test_centre }) => ({
    id, created_at, tracking_no, student_name, father_name, guardian_phone, status, applying_class, test_centre,
  }));
  return { rows, total: data.total };
}

export async function searchDonations(f: Filters): Promise<Page<DonationRow>> {
  await requireAdmin("owner");
  const db = await adminClient();
  const { data, error } = await db.rpc("search_donations", { ...donationArgs(f), p_limit: pageSize, p_offset: offset(f) });
  if (error) throw new Error(`search_donations ${error.code}`);
  return data;
}

export async function searchMessages(f: Filters): Promise<Page<MessageRow>> {
  await requireAdmin("owner");
  const db = await adminClient();
  const { data, error } = await db.rpc("search_messages", { p_query: str(f?.query), p_view: str(f?.view) || "inbox", p_limit: pageSize, p_offset: offset(f) });
  if (error) throw new Error(`search_messages ${error.code}`);
  return data;
}

export async function setAdmissionStatus(id: number, status: string): Promise<Result> {
  await requireAdmin("owner");
  if (!goodId(id) || !statuses.some((s) => s === status)) return { error: failed };
  const db = await adminClient();
  const { data, error } = await db.from("admissions").update({ status }).eq("id", id).select("id");
  if (error || !data.length) return { error: failed };
  refresh();
  return { ok: "The status was saved." };
}

// Document dekhna: 60 second chalne wala link. Editor yahan bhi rukta hai aur Storage ki RLS mein bhi.
export async function openDocument(id: number, kind: DocumentKind): Promise<{ url?: string; error?: string }> {
  await requireAdmin("owner");
  if (!goodId(id) || typeof kind !== "string" || !Object.hasOwn(documentKinds, kind)) return { error: failed };
  const { column } = documentKinds[kind];
  const db = await adminClient();
  const { data, error } = await db.from("admissions").select(column).eq("id", id).maybeSingle<Record<string, string | null>>();
  const path = data?.[column];
  if (error || !path) return { error: failed };
  const signed = await db.storage.from(documentsBucket).createSignedUrl(path, 60);
  return signed.error ? { error: "This document could not be opened. It may have been removed." } : { url: signed.data.signedUrl };
}

export async function addAdmissionNote(id: number, note: string): Promise<Result> {
  await requireAdmin("owner");
  const text = str(note, 4001).trim();
  if (!goodId(id) || !text) return { error: "Please write a note first." };
  if (text.length > 4000) return { error: "The note is too long." };
  const db = await adminClient();
  const { error } = await db.from("admission_notes").insert({ admission_id: id, note: text });
  if (error) return { error: failed };
  refresh();
  return { ok: "The note was saved." };
}

export async function deleteAdmissionNote(id: number): Promise<Result> {
  await requireAdmin("owner");
  if (!goodId(id)) return { error: failed };
  const db = await adminClient();
  const { error } = await db.from("admission_notes").delete().eq("id", id);
  if (error) return { error: failed };
  refresh();
  return { ok: "The note was deleted." };
}

export async function setDonationVerified(id: number, verified: boolean): Promise<Result> {
  await requireAdmin("owner");
  if (!goodId(id) || typeof verified !== "boolean") return { error: failed };
  const db = await adminClient();
  const { data, error } = await db.from("donations").update({ verified }).eq("id", id).select("id");
  if (error || !data.length) return { error: failed };
  return { ok: verified ? "Marked as verified." : "Marked as not verified." };
}

export async function setMessageState(id: number, change: "read" | "unread" | "archive" | "restore"): Promise<Result> {
  await requireAdmin("owner");
  const now = new Date().toISOString();
  const set = { read: { read_at: now }, unread: { read_at: null }, archive: { archived_at: now, read_at: now }, restore: { archived_at: null } }[change];
  if (!goodId(id) || !set) return { error: failed };
  const db = await adminClient();
  const { error } = await db.from("message_state").upsert({ message_id: id, ...set }, { onConflict: "message_id" });
  if (error) return { error: failed };
  return { ok: { read: "Marked as read.", unread: "Marked as unread.", archive: "Moved to the archive.", restore: "Moved back to the inbox." }[change] };
}

// CSV: wahi rows jo filter mein hain. Kis ne nikala, ye log mein likha jata hai.
export async function exportCsv(kind: "admissions" | "donations", f: Filters): Promise<{ csv?: string; error?: string }> {
  await requireAdmin("owner");
  if (kind !== "admissions" && kind !== "donations") return { error: failed };
  const db = await adminClient();
  const rows: Record<string, unknown>[] = [];
  for (;;) {
    const { data, error } = await db.rpc(kind === "admissions" ? "search_admission_forms" : "search_donations", { ...(kind === "admissions" ? admissionArgs(f) : donationArgs(f)), p_limit: 2000, p_offset: rows.length });
    if (error) return { error: failed };
    rows.push(...data.rows);
    if (!data.rows.length || rows.length >= data.total) break;
  }
  // Pehle log, phir file: log na likha ja sake to data bhi nahi milta
  const { error } = await db.rpc("log_export", { p_kind: kind, p_rows: rows.length });
  if (error) return { error: failed };
  return {
    csv: toCsv(
      kind === "admissions"
        ? [
            ["tracking_no", "Tracking number"], ["created_at", "Date"], ["status", "Status"], ["student_name", "Student"], ["father_name", "Father"], ["father_cnic", "Father's CNIC"], ["gender", "Gender"],
            ["date_of_birth", "Date of birth"], ["religion", "Religion"], ["nationality", "Nationality"], ["b_form_no", "B-Form number"],
            ["father_status", "Father's status"], ["father_death_date", "Date of father's death"], ["mother_status", "Mother's status"], ["mother_death_date", "Date of mother's death"],
            ["applying_class", "Class applying for"], ["test_centre", "Test centre"], ["current_class", "Current class (old form)"], ["last_class", "Last class passed"], ["previous_school", "Previous school"],
            ["guardian_name", "Guardian"], ["guardian_relation", "Relationship"], ["guardian_phone", "Phone"], ["whatsapp_no", "WhatsApp"], ["guardian_cnic", "Guardian's CNIC"], ["address", "Address"], ["transaction_id", "Transaction ID"], ["declaration_accepted", "Declaration accepted"], ["notes", "Notes from the form"],
          ]
        : [
            ["id", "Number"], ["created_at", "Date"], ["verified", "Verified"], ["donor_name", "Donor"], ["phone", "Phone"], ["email", "Email"], ["city", "City"],
            ["donation_type", "Type"], ["amount", "Amount"], ["method", "Method"], ["reference", "Transaction ID"], ["message", "Message"],
          ],
      rows,
    ),
  };
}
