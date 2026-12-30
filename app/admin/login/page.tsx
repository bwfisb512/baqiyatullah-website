import { Suspense } from "react";
import AuthCard from "@/components/admin/AuthCard";
import { LoginForm } from "@/components/admin/AuthForms";
import { Notice } from "@/components/admin/ui";
import { supabaseEnv } from "@/lib/admin/config";

export const metadata = { title: "Log in" };

export default function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  return (
    <AuthCard title="BWF Admin" help="اپنا ای میل اور پاس ورڈ لکھ کر لاگ اِن کریں۔">
      {!supabaseEnv && <Notice state={{ error: "The database is not connected yet (.env.local is missing), so nobody can log in." }} />}
      <Suspense>
        <ResetDone searchParams={searchParams} />
      </Suspense>
      <LoginForm />
    </AuthCard>
  );
}

async function ResetDone({ searchParams }: Pick<PageProps<"/admin/login">, "searchParams">) {
  const { reset } = await searchParams;
  return reset ? <div className="mb-4"><Notice state={{ ok: "Your password was changed. Please log in with the new one." }} /></div> : null;
}
