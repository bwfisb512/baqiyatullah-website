// "admissions" ki row se chhapne wale form ka data. Kamyabi wala safha aur admin panel dono yehi
// istemal karte hain, taa ke dono printout hamesha ek jaise hon.
import type { PrintData } from "@/components/AdmissionPrint";
import { documentKinds, type DocumentKind } from "@/lib/admission";
import { choiceLabel, type AdmissionState } from "@/lib/admission-settings";
import type { Content } from "@/lib/content";
import type { Lang } from "@/lib/i18n";

// Purani rows mein naye khane null hote hain
export type PrintRow = {
  student_name: string;
  father_name: string;
  father_cnic?: string | null;
  gender?: string | null;
  date_of_birth: string | null;
  religion?: string | null;
  nationality?: string | null;
  b_form_no?: string | null;
  father_status: string | null;
  mother_status?: string | null;
  father_death_date?: string | null;
  mother_death_date?: string | null;
  applying_class?: string | null;
  last_class?: string | null;
  previous_school?: string | null;
  guardian_name: string | null;
  guardian_relation: string | null;
  guardian_cnic?: string | null;
  guardian_phone: string | null;
  whatsapp_no?: string | null;
  address: string | null;
  test_centre?: string | null;
  transaction_id?: string | null;
  declaration_accepted?: boolean | null;
};
type Setup = { lang: Lang; settings: Pick<AdmissionState, "classes" | "centres">; genders: Content["forms"]["admission"]["genderOptions"] };

export function toPrintData(row: PrintRow, saved: { tracking: string; submitted: string; uploaded: DocumentKind[] }, { lang, settings, genders }: Setup): PrintData {
  return {
    ...saved,
    studentName: row.student_name,
    fatherName: row.father_name,
    fatherCnic: row.father_cnic,
    gender: genders.find((g) => g.value === row.gender)?.label ?? row.gender,
    birth: row.date_of_birth,
    religion: row.religion,
    nationality: row.nationality,
    bForm: row.b_form_no,
    fatherStatus: row.father_status,
    motherStatus: row.mother_status,
    fatherDeath: row.father_death_date,
    motherDeath: row.mother_death_date,
    className: choiceLabel(settings.classes, row.applying_class, lang),
    lastClass: row.last_class,
    previousSchool: row.previous_school,
    guardianName: row.guardian_name,
    relation: row.guardian_relation,
    cnic: row.guardian_cnic,
    phone: row.guardian_phone,
    address: row.address,
    centre: choiceLabel(settings.centres, row.test_centre, lang),
    whatsapp: row.whatsapp_no,
    transaction: row.transaction_id,
    declared: row.declaration_accepted === true,
  };
}

export const uploadedKinds = (row: Record<string, unknown>) => (Object.keys(documentKinds) as DocumentKind[]).filter((k) => row[documentKinds[k].column]);
