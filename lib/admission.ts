// Dakhla form ki pakki (fixed) values: public form, admin panel aur SQL teeno mein yehi hain.
// Yahan kuch badlein to supabase/schema.sql + ek nayi SQL file mein bhi badlein (storage policy).
// Classes, test centres aur fee yahan nahi: admin panel > Admission settings (lib/admission-settings.ts).

export const fatherAliveValue = "حیات (نادار / مستحق)";
export const fatherDeceasedValue = "وفات پا چکے";

export const motherDeceasedValue = "Deceased"; // doosri value "Alive" hai (motherAliveOptions)

export const documentsBucket = "admission-documents"; // PRIVATE. site-media (public) kabhi nahi.
export const maxFileBytes = 10 * 1024 * 1024;

// key = storage mein file ka pakka naam, column = admissions table ka khana
export const documentKinds = {
  receipt: { column: "receipt_path", title: "Payment receipt", photoOnly: false },
  "death-certificate": { column: "death_certificate_path", title: "Father's death certificate", photoOnly: false },
  photo: { column: "photo_path", title: "Passport size photo", photoOnly: true },
  "guardian-cnic": { column: "guardian_cnic_path", title: "Parent or caretaker CNIC", photoOnly: false },
} as const;
export type DocumentKind = keyof typeof documentKinds;

// Urdu / Arabic hindse (۰-۹, ٠-٩) ko 0-9 banana, space, har qisam ka dash aur na dikhne wale nishan hatana
export const plainDigits = (s: string) =>
  s.replace(/[۰-۹٠-٩]/g, (c) => String((c.charCodeAt(0) - (c >= "۰" ? 0x06f0 : 0x0660)) % 10)).replace(/[\s()\p{Pd}\u2212\u0640\u200B-\u200F\u202A-\u202E\u2066-\u2069]/gu, "");

// 13 hindse => 12345-1234567-1 (CNIC aur B-Form)
export const cnicText = (digits: string) => digits.replace(/^(\d{5})(\d{7})(\d)$/, "$1-$2-$3");

export type InsertResult = { ok: true; demo?: boolean } | { ok: false; message: string; code?: string };
export type Submission = { key: string; id: string; tracking: string; taken?: string };

const newTracking = () => `BWF-${new Date().getFullYear().toString().slice(2)}-${Math.floor(10000 + Math.random() * 90000)}`;

// Row save karna, dobara koshish (retry) ke sath mehfooz:
//  - internet kat jaye to pata nahi chalta ke row save hui ya nahi. submission_id (unique) ki wajah
//    se dobara bhejne par doosri row nahi banti; database "submission_id pehle se hai" kehta hai.
//  - tracking number kisi aur ka nikal aaye to naya number bana kar dobara bhejte hain.
//  - jawab badal diye gaye hon to ye nayi darkhwast hai (naya id).
export async function submitOnce(
  row: Record<string, unknown>,
  previous: Submission | null,
  insert: (row: Record<string, unknown>) => Promise<InsertResult>,
): Promise<{ submission: Submission; result: InsertResult }> {
  const key = JSON.stringify(row);
  const sub: Submission = previous?.key === key ? { ...previous } : { key, id: crypto.randomUUID(), tracking: newTracking() };
  let result: InsertResult = { ok: false, message: "" };
  for (let i = 0; i < 5; i++) {
    result = await insert({ ...row, submission_id: sub.id, tracking_no: sub.tracking });
    if (result.ok || result.code !== "23505") break;
    if (result.message.includes("submission_id")) {
      // Pichhli koshish asal mein save ho chuki thi. Us ka number wo hai jo "pehle se maujood" nikla tha.
      sub.tracking = sub.taken ?? sub.tracking;
      result = { ok: true };
      break;
    }
    sub.taken = sub.tracking;
    sub.tracking = newTracking();
  }
  return { submission: sub, result };
}
