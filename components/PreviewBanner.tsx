// Sirf preview mein dikhne wali patti (aam visitor ko kabhi nahi dikhti)
import { draftMode } from "next/headers";
import { redirect } from "next/navigation";

async function exitPreview() {
  "use server";
  (await draftMode()).disable();
  redirect("/admin/content");
}

export default async function PreviewBanner() {
  const { isEnabled } = await draftMode();
  if (!isEnabled) return null;
  return (
    <aside dir="ltr" lang="en" role="status" className="latin flex flex-wrap items-center justify-center gap-3 bg-gold-300 px-4 py-2 text-sm font-semibold text-ink">
      <span>Preview: visitors cannot see your unpublished changes yet.</span>
      <form action={exitPreview}>
        <button className="rounded-btn bg-white px-3 py-1 font-bold">Exit preview</button>
      </form>
    </aside>
  );
}
