import AuthCard from "@/components/admin/AuthCard";
import { ResetForm } from "@/components/admin/AuthForms";

export const metadata = { title: "Reset password" };

export default function ResetPasswordPage() {
  return (
    <AuthCard title="Reset your password" help="اپنا ای میل لکھیں، ہم نیا پاس ورڈ بنانے کا لنک بھیج دیں گے۔">
      <ResetForm />
    </AuthCard>
  );
}
