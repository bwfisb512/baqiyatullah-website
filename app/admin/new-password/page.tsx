import { Suspense } from "react";
import AuthCard from "@/components/admin/AuthCard";
import { NewPasswordForm } from "@/components/admin/AuthForms";
import { Loading } from "@/components/admin/ui";

export const metadata = { title: "New password" };

// Email ka link yahan aata hai. Token sirf "Save" dabane par istemal hota hai, is liye
// email check karne wale software (jo link khud khol lete hain) usay zaya nahi karte.
export default function NewPasswordPage({ searchParams }: PageProps<"/admin/new-password">) {
  return (
    <AuthCard title="Choose a new password" help="نیا پاس ورڈ دو دفعہ لکھیں اور محفوظ کریں۔">
      <Suspense fallback={<Loading />}>
        <Form searchParams={searchParams} />
      </Suspense>
    </AuthCard>
  );
}

async function Form({ searchParams }: Pick<PageProps<"/admin/new-password">, "searchParams">) {
  const { token_hash } = await searchParams;
  return <NewPasswordForm token={typeof token_hash === "string" ? token_hash : ""} />;
}
