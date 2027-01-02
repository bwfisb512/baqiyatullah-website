// Saboot ke dakhla band ho to database bhi rokta hai: ASAL Supabase par chalta hai.
// "admission-settings.sql" chalane ke BAAD, project folder mein:
//
//   node --env-file=.env.local supabase/test-admission-settings.mjs
//
// Do dafa chalayein: ek dafa dakhla KHULA ho, aur ek dafa admin panel se BAND kar ke.
// Ye khud kuch kholta / band nahi karta, aur koi darkhwast, atiya ya paigham save nahi hota: har row
// jaan boojh kar adhoori hai. 42501 = taale ne roka. 23502 = taala khula tha, magar zaroori khana khali hai.
import { randomUUID } from "node:crypto";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
let failed = 0;
const check = (label, good, extra = "") => {
  if (!good) failed++;
  console.log(good ? "PASS" : "FAIL", label, good ? "" : extra);
};
const send = async (path, body, method = "POST") => {
  const res = await fetch(`${url}/rest/v1/${path}`, { method, headers: { apikey: key, "Content-Type": "application/json" }, body: body && JSON.stringify(body) });
  return { ok: res.ok, data: await res.json().catch(() => null) };
};
const code = async (table, row) => {
  const r = await send(table, row);
  return r.ok ? "saved" : r.data?.code;
};

const state = await send("rpc/admission_state", {});
check("website can read the settings", state.ok, JSON.stringify(state.data));
if (!state.ok) process.exit(1);
const { open, classes, centres } = state.data;
console.log(`\nAdmissions are ${open ? "OPEN" : "CLOSED"} now\n`);
const applying_class = classes.find((c) => c.on).value;
const test_centre = centres.find((c) => c.on).value;

const real = await code("admissions", { applying_class, test_centre });
check(open ? "open: application passes the lock" : "closed: application is refused", real === (open ? "23502" : "42501"), real);
const unknown = await code("admissions", { applying_class: "no such class", test_centre });
check("unknown class is always refused", unknown === "42501", unknown);
const donation = await code("donations", {});
check("donations are not locked", donation === "23502", donation);
const message = await code("messages", {});
check("messages are not locked", message === "23502", message);
check("anon cannot read the settings table", !(await send("admission_settings?select=*", undefined, "GET")).ok);
check("anon cannot save settings", !(await send("rpc/admission_settings_save", { p: {}, p_revision: 1 })).ok);

if (!open) {
  const path = `${randomUUID()}/receipt.pdf`;
  const res = await fetch(`${url}/storage/v1/object/admission-documents/${path}`, { method: "POST", headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/pdf" }, body: "%PDF-1.4 test" });
  check("closed: document upload is refused", !res.ok, `uploaded! Delete it: Storage > admission-documents > ${path}`);
} else console.log("SKIPPED upload test: close admissions first (an open upload would leave a file behind)");
console.log(`\n${failed ? `${failed} FAILED` : "No failures"}`);
process.exitCode = failed ? 1 : 0;
