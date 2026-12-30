// Login, password reset waghera ke safhon ka chhota dabba
import Image from "next/image";
import type { ReactNode } from "react";
import { UrduHelp } from "@/components/admin/ui";

export default function AuthCard({ title, help, children }: { title: string; help: string; children: ReactNode }) {
  return (
    <main className="grid min-h-screen place-items-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-brand-200 bg-white p-6 shadow-sm md:p-8">
        <Image src="/images/logo.png" alt="" width={64} height={64} loading="eager" className="mx-auto rounded-full" />
        <h1 className="font-display mt-4 text-center text-2xl text-brand-900">{title}</h1>
        <UrduHelp className="mt-1 mb-6 text-center">{help}</UrduHelp>
        {children}
      </div>
    </main>
  );
}
