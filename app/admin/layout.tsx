// Admin panel ka apna root layout (website ka layout app/[lang]/layout.tsx mein alag hai).
// Yahan koi private data nahi: login ki jaanch (panel)/layout.tsx aur har safhe mein hoti hai.
import type { Metadata } from "next";
import { fontClasses } from "@/lib/fonts";
import "../globals.css";

export const metadata: Metadata = {
  title: { default: "Admin | BWF", template: "%s | BWF Admin" },
  robots: { index: false, follow: false },
  icons: { icon: "/images/logo.png" },
};

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="en" dir="ltr" className={fontClasses}>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
