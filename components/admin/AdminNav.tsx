"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Role } from "@/lib/admin/auth";

// Menu. owner: true = sirf owner ko dikhta hai (asal rok server aur database par hai).
const items: { href: string; label: string; owner?: boolean }[] = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/admissions", label: "Admissions", owner: true },
  { href: "/admin/admission-settings", label: "Admission settings", owner: true },
  { href: "/admin/donations", label: "Donations", owner: true },
  { href: "/admin/messages", label: "Messages", owner: true },
  { href: "/admin/content", label: "Website content" },
  { href: "/admin/highlights", label: "Highlights" },
  { href: "/admin/images", label: "Images" },
  { href: "/admin/contact", label: "Contact details" },
  { href: "/admin/payment", label: "Payment details", owner: true },
  { href: "/admin/appearance", label: "Appearance" },
  { href: "/admin/seo", label: "SEO (Google)" },
  { href: "/admin/history", label: "Older versions" },
  { href: "/admin/users", label: "Admin users", owner: true },
  { href: "/admin/activity", label: "Activity log", owner: true },
];

export default function AdminNav({ role }: { role: Role }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin" className="flex gap-1 overflow-x-auto lg:grid lg:content-start">
      {items
        .filter((i) => !i.owner || role === "owner")
        .map((i) => {
          const active = i.href === "/admin" ? pathname === i.href : pathname.startsWith(i.href);
          return (
            <Link
              key={i.href}
              href={i.href}
              aria-current={active ? "page" : undefined}
              className={`rounded-btn px-4 py-2.5 font-semibold whitespace-nowrap transition ${active ? "bg-brand-700 text-white" : "text-brand-900 hover:bg-brand-50"}`}
            >
              {i.label}
            </Link>
          );
        })}
    </nav>
  );
}
