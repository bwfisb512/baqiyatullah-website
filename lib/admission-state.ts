// Server par dakhle ki settings (sab ke liye ek jaisi, is liye cache hoti hain).
//  - Admin save kare: updateTag(admissionTag), safhe foran naye bante hain.
//  - Tareekh par khud khulna / band hona: cache ko ghari ka pata nahi, is liye yahan zyada se zyada
//    5 minute, aur browser (AdmissionLive) safha khulte hi aur phir har minute database se poochta hai.
import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { defaultState, fetchState, type AdmissionState } from "@/lib/admission-settings";

export const admissionTag = "admission-settings";

export async function getAdmissionState(): Promise<AdmissionState> {
  "use cache";
  cacheTag(admissionTag);
  const state = await fetchState();
  // expire 5 minute se kam na karein, warna safha build mein pehle se nahi ban sakta
  cacheLife({ stale: 300, revalidate: state ? 300 : 60, expire: 3600 });
  if (!state) console.error("Admission settings Supabase se nahi aayin, default dikha rahe hain");
  return state ?? defaultState;
}
