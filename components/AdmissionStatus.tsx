import { Icon, Ltr } from "@/components/ui";
import { dayText, feeText, momentText, type AdmissionState } from "@/lib/admission-settings";
import type { Content } from "@/lib/content";
import type { Lang } from "@/lib/i18n";

export type StatusText = Content["admissionPage"]["status"];
export type Contact = Pick<Content["site"], "phones" | "whatsapp" | "email" | "address">;

// Dakhla khula / band ka dabba. Website, home page aur admin ka preview teeno yehi dikhate hain.
// compact = home page: sirf notice aur tareekhein.
export default function AdmissionStatus({ state, lang, text, contact, compact = false }: { state: AdmissionState; lang: Lang; text: StatusText; contact: Contact; compact?: boolean }) {
  const { open } = state;
  const notice = open ? state.openNotice[lang] || text.openDefault : state.closedNotice[lang] || text.closedDefault;
  const names = (list: AdmissionState["classes"]) => list.filter((c) => c.on).map((c) => c[lang]).join(lang === "ur" ? "، " : ", ");
  const moment = (iso: string) => `${momentText(iso, lang)} (${text.pakistanTime})`;
  const rows: [string, string | null][] = open
    ? [
        [text.closes, state.closesAt && moment(state.closesAt)],
        [text.testDate, state.testDate && dayText(state.testDate, lang)],
        ...(compact ? [] : ([[text.classes, names(state.classes)], [text.centres, names(state.centres)], [text.fee, feeText(state.fee, lang)]] as [string, string][])),
      ]
    : [[text.opens, state.opensAt && moment(state.opensAt)]];
  const shown = rows.filter(([, v]) => v);

  return (
    <div className={`rounded-2xl border p-6 md:p-7 ${open ? "border-brand-200 bg-white" : "border-gold-300 bg-gold-100"}`}>
      <h2 className="flex items-center gap-3 text-2xl font-bold text-brand-900 rtl:pb-1">
        <Icon name={open ? "check" : "clock"} className="h-6 w-6 shrink-0 text-brand-700" /> {open ? text.openTitle : text.closedTitle}
      </h2>
      <p className="mt-3 break-words whitespace-pre-line">{notice}</p>
      {shown.length > 0 && (
        <dl className="mt-4 grid gap-3">
          {shown.map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-muted">{label}</dt>
              <dd className="font-bold break-words text-brand-900">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {!open && !compact && (
        <div className="mt-5 border-t border-gold-300 pt-4">
          <h3 className="font-bold text-brand-900 rtl:pb-1">{text.contactTitle}</h3>
          <ul className="mt-2 grid gap-2">
            {contact.phones.map((p) => (
              <li key={p} className="flex items-center gap-2"><Icon name="phone" className="h-4 w-4 shrink-0 text-brand-700" /><a href={`tel:${p.replace(/\s/g, "")}`} className="underline"><Ltr>{p}</Ltr></a></li>
            ))}
            <li className="flex items-center gap-2"><Icon name="chat" className="h-4 w-4 shrink-0 text-brand-700" /><a href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noreferrer" className="underline">WhatsApp</a></li>
            <li className="flex items-center gap-2"><Icon name="mail" className="h-4 w-4 shrink-0 text-brand-700" /><a href={`mailto:${contact.email}`} className="min-w-0 break-all underline"><Ltr>{contact.email}</Ltr></a></li>
            <li className="flex items-start gap-2"><Icon name="pin" className="mt-1.5 h-4 w-4 shrink-0 text-brand-700" />{contact.address}</li>
          </ul>
        </div>
      )}
    </div>
  );
}
