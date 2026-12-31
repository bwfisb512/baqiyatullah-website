// Saboot ke dakhle ke documents band hain: ASAL Supabase par chalta hai.
// "admission-update.sql" chalane ke BAAD, project folder mein:
//
//   node --env-file=.env.local supabase/test-documents.mjs
//
// Phir editor, aam login (jo admin nahi) aur owner ka email + password poochta hai (Enter = chhor dein).
// Ek chhoti test file banti hai. Aakhir mein us ka path aata hai: dashboard > Storage se mita dein.
import { randomUUID } from "node:crypto";
import { createInterface } from "node:readline/promises";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const bucket = "admission-documents";
const client = () => createClient(url, key, { auth: { persistSession: false } });
let failed = 0;
const check = (label, good, extra = "") => {
  if (!good) failed++;
  console.log(good ? "PASS" : "FAIL", label, good ? "" : extra);
};

const path = `${randomUUID()}/receipt.pdf`;
const pdf = (text) => new Blob([`%PDF-1.4 ${text}`], { type: "application/pdf" });
const up = (db, p, body, opt = {}) => db.storage.from(bucket).upload(p, body, { contentType: "application/pdf", ...opt });

// Ye banda file nahi khol sakta
async function cannotOpen(who, db) {
  const s = db.storage.from(bucket);
  check(`${who}: cannot download`, !!(await s.download(path)).error);
  check(`${who}: cannot make a signed link`, !!(await s.createSignedUrl(path, 60)).error);
  const list = await s.list(path.split("/")[0]);
  check(`${who}: cannot list files`, !!list.error || list.data.length === 0);
  check(`${who}: cannot overwrite`, !!(await up(db, path, pdf("changed"), { upsert: true })).error);
  const gone = await s.remove([path]);
  check(`${who}: cannot delete`, !!gone.error || gone.data.length === 0);
  const rows = await db.from("admissions").select("id").limit(1);
  check(`${who}: cannot read applications`, !!rows.error || rows.data.length === 0);
}

const anon = client();
const first = await up(anon, path, pdf("test"));
check("anon: can upload a correct file", !first.error, first.error?.message);
if (first.error) process.exit(1); // file hi nahi to baqi PASS jhoote honge
check("public link does not work", !(await fetch(`${url}/storage/v1/object/public/${bucket}/${path}`)).ok);
check("anon: wrong file name refused", !!(await up(anon, `${randomUUID()}/ali.pdf`, pdf("x"))).error);
check("anon: no random folder refused", !!(await up(anon, "receipt.pdf", pdf("x"))).error);
check("bucket: wrong file type refused", !!(await up(anon, `${randomUUID()}/receipt.pdf`, new Blob(["<b>"], { type: "text/html" }), { contentType: "text/html" })).error);
check("bucket: more than 10 MB refused", !!(await up(anon, `${randomUUID()}/receipt.pdf`, new Blob([new Uint8Array(10 * 1024 * 1024 + 1)], { type: "application/pdf" }))).error);
await cannotOpen("anon", anon);

const ask = createInterface({ input: process.stdin, output: process.stdout });
let ownerTested = false;
for (const who of ["editor", "non-admin login", "owner"]) {
  const email = (await ask.question(`\n${who} email (Enter = skip): `)).trim();
  if (!email) {
    console.log("SKIPPED", who);
    continue;
  }
  const db = client();
  const login = await db.auth.signInWithPassword({ email, password: await ask.question("password: ") });
  if (login.error) {
    check(`${who}: login`, false, login.error.message);
    continue;
  }
  if (who !== "owner") await cannotOpen(who, db);
  else {
    ownerTested = true;
    const file = await db.storage.from(bucket).download(path);
    check("owner: can open, and the file was not changed or deleted", !file.error && (await file.data.text()) === "%PDF-1.4 test", file.error?.message);
  }
  await db.auth.signOut();
}
ask.close();
if (!ownerTested) console.log("\nNOTE: without the owner test we cannot confirm that the file still exists, so run it once with the owner too.");
console.log(`\n${failed ? `${failed} FAILED` : "No failures"}. Delete this test file in the dashboard: Storage > ${bucket} > ${path}`);
process.exitCode = failed ? 1 : 0;
