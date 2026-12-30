"use client";

import { useActionState, useRef, useState, useTransition } from "react";
import { Card, Notice, UrduHelp, buttonStyles } from "@/components/admin/ui";
import type { Admin } from "@/lib/admin/auth";
import type { FormState } from "@/lib/admin/auth-actions";
import { addAdmin, changeRole, removeAdmin } from "@/lib/admin/user-actions";

const roleNames = { owner: "Owner (everything)", editor: "Editor (website content only)" };

export default function UsersPanel({ admins, me }: { admins: Admin[]; me: string }) {
  const [added, add, adding] = useActionState(addAdmin, {});
  const [result, setResult] = useState<FormState>({});
  const [pending, start] = useTransition();
  const [target, setTarget] = useState<Admin | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const run = (job: () => Promise<FormState>) =>
    start(async () => {
      try {
        setResult(await job());
      } catch {
        setResult({ error: "Could not reach the server. Please try again." });
      }
    });

  return (
    <div className="grid gap-6">
      <Card>
        <h2 className="mb-4 text-lg font-bold text-brand-900">People with access</h2>
        <Notice state={result} />
        <ul className="mt-2 divide-y divide-brand-100">
          {admins.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div className="min-w-0">
                <p className="font-bold">{a.name || a.email}{a.id === me && " (you)"}</p>
                <p className="text-sm break-all text-muted">{a.email}</p>
              </div>
              {a.id === me ? (
                <span className="text-sm font-semibold text-brand-800">{roleNames[a.role]}</span>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <button type="button" disabled={pending} className={buttonStyles.outline} onClick={() => run(() => changeRole(a.id, a.role === "owner" ? "editor" : "owner"))}>
                    {a.role === "owner" ? "Owner: change to Editor" : "Editor: change to Owner"}
                  </button>
                  <button
                    type="button"
                    disabled={pending}
                    className={`${buttonStyles.outline} text-red-700`}
                    onClick={() => {
                      setTarget(a);
                      dialog.current?.showModal();
                    }}
                  >
                    Remove
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </Card>

      <Card>
        <h2 className="text-lg font-bold text-brand-900">Add a person</h2>
        <ol className="mt-2 list-decimal ps-5 text-sm text-muted">
          <li>In the Supabase dashboard, open Authentication, then Users, then Add user.</li>
          <li>Enter their email and a strong password, and keep &quot;Auto Confirm User&quot; on.</li>
          <li>Enter the same email here and choose a role.</li>
        </ol>
        <UrduHelp className="mt-2">پہلے سپابیس میں نیا یوزر بنائیں، پھر وہی ای میل یہاں لکھ کر کردار منتخب کریں۔</UrduHelp>
        <form action={add} className="mt-4 grid gap-4 md:grid-cols-3">
          <div className="field"><label htmlFor="new-email">Email</label><input id="new-email" name="email" type="email" required /></div>
          <div className="field"><label htmlFor="new-name">Name</label><input id="new-name" name="name" maxLength={100} /></div>
          <div className="field">
            <label htmlFor="new-role">Role</label>
            <select id="new-role" name="role" defaultValue="editor">
              <option value="editor">{roleNames.editor}</option>
              <option value="owner">{roleNames.owner}</option>
            </select>
          </div>
          <div className="md:col-span-3"><Notice state={added} /></div>
          <button disabled={adding} className={`${buttonStyles.primary} justify-self-start`}>{adding ? "Adding…" : "Add person"}</button>
        </form>
      </Card>

      <dialog ref={dialog} aria-labelledby="remove-title" className="m-auto w-[min(92vw,28rem)] rounded-2xl p-6 backdrop:bg-black/50">
        <h2 id="remove-title" className="text-lg font-bold">Remove access?</h2>
        <p className="mt-2 break-words">{target?.email} will no longer be able to open the admin panel.</p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" autoFocus className={buttonStyles.outline} onClick={() => dialog.current?.close()}>Cancel</button>
          <button
            type="button"
            className={buttonStyles.danger}
            onClick={() => {
              dialog.current?.close();
              if (target) run(() => removeAdmin(target.id));
            }}
          >
            Remove
          </button>
        </div>
      </dialog>
    </div>
  );
}
