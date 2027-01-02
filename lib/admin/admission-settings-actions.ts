"use server";
// Dakhla kholna / band karna: sirf owner. Asal jaanch database ke function mein hai
// (admission_settings_save): yahan sirf us ki ghalti ko saada jumle mein badalte hain.
import { updateTag } from "next/cache";
import { readState, type AdmissionState } from "@/lib/admission-settings";
import { admissionTag } from "@/lib/admission-state";
import { requireAdmin } from "./auth";
import { adminClient } from "./session";

export type SettingsResult = { ok?: string; error?: string; state?: AdmissionState };

const messages: Record<string, string> = {
  settings_changed: "Someone else changed these settings while you were working. Reload this page and try again.",
  past_date: "A date you entered has already passed. Choose a later date or clear it.",
  bad_dates: "The closing date must be after the opening date. If admissions are closed, a closing date also needs an opening date.",
  bad_list: "Each class and test centre needs an English name and an Urdu name (up to 80 letters). The saved name can only use English letters, numbers, spaces, dots and dashes.",
  same_value: "Two classes or two test centres have the same saved name.",
  none_on: "At least one class and one test centre must be available.",
  value_removed: "A saved class or test centre cannot be removed. Turn it off instead.",
};

export async function saveAdmissionSettings(s: AdmissionState, revision: number): Promise<SettingsResult> {
  await requireAdmin("owner");
  const failed = { error: "Something went wrong and nothing was saved. Please try again." };
  if (typeof s !== "object" || s === null || !Number.isSafeInteger(revision)) return failed;
  if (!Number.isInteger(s.fee) || s.fee < 1 || s.fee > 1000000) return { error: "Enter the fee as a whole number, for example 500." };
  const notices = [s.openNotice?.en, s.openNotice?.ur, s.closedNotice?.en, s.closedNotice?.ur];
  if (notices.some((n) => typeof n !== "string" || n.length > 1000)) return { error: "Each notice can have up to 1000 letters." };

  const db = await adminClient();
  const { data, error } = await db.rpc("admission_settings_save", {
    p_revision: revision,
    p: {
      open: s.open, opens_at: s.opensAt, closes_at: s.closesAt,
      notice_open_en: notices[0], notice_open_ur: notices[1], notice_closed_en: notices[2], notice_closed_ur: notices[3],
      test_date: s.testDate || null, fee: s.fee, classes: s.classes, centres: s.centres, show_on_home: s.showOnHome,
    },
  });
  if (error) return messages[error.message] ? { error: messages[error.message] } : failed;
  updateTag(admissionTag); // home aur admission ke safhe foran naye bante hain
  const state = readState(data);
  return state ? { ok: `Saved. Admissions are now ${state.open ? "OPEN" : "CLOSED"}.`, state } : failed;
}
