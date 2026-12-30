"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { offline, useConfirm } from "@/components/admin/hooks";
import { Notice, buttonStyles } from "@/components/admin/ui";
import { restoreVersion } from "@/lib/admin/content-actions";

export default function RestoreButton({ section, version, href }: { section: string; version: number | null; href: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ask, dialog] = useConfirm();
  return (
    <div>
      <button
        type="button"
        disabled={busy}
        className={buttonStyles.outline}
        onClick={async () => {
          if (!(await ask({ title: "Open this version as a draft?", text: "The website does not change yet: you can look at it first, then press Publish. If this page already has a draft, that draft is replaced.", yes: "Open as draft" }))) return;
          setBusy(true);
          setError("");
          try {
            const r = await restoreVersion(section, version);
            if (r.ok) router.push(href);
            else setError(r.error ?? offline);
          } catch {
            setError(offline);
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy ? "Opening…" : "Restore"}
      </button>
      <Notice state={{ error }} />
      {dialog}
    </div>
  );
}
