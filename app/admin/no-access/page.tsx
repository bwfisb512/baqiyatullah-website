import Link from "next/link";
import AuthCard from "@/components/admin/AuthCard";
import LogoutButton from "@/components/admin/LogoutButton";
import { buttonStyles } from "@/components/admin/ui";

export const metadata = { title: "No access" };

export default function NoAccessPage() {
  return (
    <AuthCard title="No access" help="آپ کو یہ صفحہ کھولنے کی اجازت نہیں ہے۔ ضرورت ہو تو ادارے کے اونر سے رابطہ کریں۔">
      <p className="text-center">Your account is not allowed to open this page. If you need it, please ask an owner.</p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/admin" className={buttonStyles.primary}>Dashboard</Link>
        <LogoutButton />
      </div>
    </AuthCard>
  );
}
