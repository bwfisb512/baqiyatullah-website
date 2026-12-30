import UsersPanel from "@/components/admin/UsersPanel";
import { PageTitle } from "@/components/admin/ui";
import { requireAdmin, type Role } from "@/lib/admin/auth";
import { adminClient } from "@/lib/admin/session";

export const metadata = { title: "Admin users" };

export default async function UsersPage() {
  const me = await requireAdmin("owner");
  const db = await adminClient();
  const { data, error } = await db.from("admins").select("user_id, email, full_name, role").order("created_at");
  if (error) throw new Error(`admins list (${error.code})`);
  return (
    <>
      <PageTitle title="Admin users" help="یہاں طے کریں کہ ایڈمن پینل کون کھول سکتا ہے۔" />
      <UsersPanel me={me.id} admins={data.map((a) => ({ id: a.user_id, email: a.email, name: a.full_name, role: a.role as Role }))} />
    </>
  );
}
