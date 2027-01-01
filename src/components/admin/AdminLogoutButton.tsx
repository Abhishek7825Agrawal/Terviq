"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function AdminLogoutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function logout() {
    setPending(true);
    setError("");
    try {
      const response = await fetch("/admin/auth/logout", { method: "POST", credentials: "same-origin", cache: "no-store" });
      if (!response.ok) {
        setError("Sign-out is temporarily unavailable. Please try again.");
        return;
      }
      router.refresh();
    } catch {
      setError("Sign-out is temporarily unavailable. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={logout}
        disabled={pending}
        className="rounded-lg border border-brand-border bg-white px-4 py-2.5 text-sm font-semibold text-brand-black transition-colors hover:border-brand-blue hover:text-brand-blue disabled:opacity-60"
      >
        {pending ? "Signing out…" : "Sign out"}
      </button>
      {error && <p role="alert" className="text-sm text-state-error">{error}</p>}
    </div>
  );
}
