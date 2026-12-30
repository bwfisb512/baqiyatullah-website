"use client";

import { useState } from "react";
import { buttonStyles } from "@/components/admin/ui";
import { logout } from "@/lib/admin/auth-actions";

// Logout ke baad safha poora dobara load hota hai, taa ke browser ki yaad-dasht
// (memory) mein khule hue safhon ka data baqi na rahe.
export default function LogoutButton() {
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      className={buttonStyles.outline}
      onClick={async () => {
        setBusy(true);
        try {
          await logout();
        } finally {
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- poora reload jaan boojh kar
          window.location.assign("/admin/login");
        }
      }}
    >
      {busy ? "Logging out…" : "Log out"}
    </button>
  );
}
