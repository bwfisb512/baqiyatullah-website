import Image from "next/image";
import { Suspense, type ReactNode } from "react";
import AdminNav from "@/components/admin/AdminNav";
import LogoutButton from "@/components/admin/LogoutButton";
import { Loading } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";

// Suspense ke bahar sirf khali dhancha hai. Login ki jaanch andar, har request par hoti hai.
export default function PanelLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="container-x py-10"><Loading /></div>}>
      <Panel>{children}</Panel>
    </Suspense>
  );
}

async function Panel({ children }: { children: ReactNode }) {
  const admin = await requireAdmin();
  return (
    <>
      <header className="border-b border-brand-200 bg-white">
        <div className="container-x flex flex-wrap items-center justify-between gap-3 py-3">
          <div className="flex items-center gap-3">
            <Image src="/images/logo.png" alt="" width={40} height={40} className="rounded-full" />
            <p className="font-bold text-brand-900">BWF Admin</p>
          </div>
          <div className="flex min-w-0 flex-wrap items-center gap-3">
            <p className="min-w-0 truncate text-sm text-muted">{admin.name || admin.email} · {admin.role === "owner" ? "Owner" : "Editor"}</p>
            <a href="/en" target="_blank" rel="noreferrer" className="text-sm font-semibold text-brand-800 underline">View website</a>
            <LogoutButton />
          </div>
        </div>
      </header>
      <div className="container-x grid gap-6 py-6 lg:grid-cols-[14rem_1fr]">
        <AdminNav role={admin.role} />
        <main className="min-w-0"><Suspense fallback={<Loading />}>{children}</Suspense></main>
      </div>
    </>
  );
}
