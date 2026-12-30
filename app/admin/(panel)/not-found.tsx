import Link from "next/link";
import { Card, UrduHelp, buttonStyles } from "@/components/admin/ui";

export default function PanelNotFound() {
  return (
    <Card>
      <h1 className="text-xl font-bold">Not found</h1>
      <p className="mt-2 text-muted">This page or record does not exist.</p>
      <UrduHelp className="mt-1 mb-4">یہ صفحہ یا ریکارڈ موجود نہیں ہے۔</UrduHelp>
      <Link href="/admin" className={buttonStyles.primary}>Dashboard</Link>
    </Card>
  );
}
