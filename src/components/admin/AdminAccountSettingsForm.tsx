"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

const inputClass =
  "min-h-11 w-full rounded-lg border border-brand-border bg-white px-3.5 text-sm text-brand-black placeholder:text-brand-grey focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/15";

export function AdminAccountSettingsForm({
  email,
  initialDisplayName,
}: {
  email: string;
  initialDisplayName: string | null;
}) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState(initialDisplayName ?? "");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    setError("");
    setFieldErrors({});
    try {
      const response = await fetch("/admin/settings/account/update", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName: displayName.trim() || null }),
        credentials: "same-origin",
        cache: "no-store",
      });
      const result: { ok?: boolean; error?: string; fieldErrors?: Record<string, string> } = await response.json();
      if (!response.ok || !result.ok) {
        setError(result.error ?? "Unable to update account profile.");
        setFieldErrors(result.fieldErrors ?? {});
        return;
      }
      setMessage("Account profile updated.");
      router.refresh();
    } catch {
      setError("Unable to update account profile. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4" aria-label="Update admin profile">
      <div>
        <label htmlFor="admin-profile-email" className="mb-1.5 block text-sm font-medium text-brand-black">
          Admin email
        </label>
        <input
          id="admin-profile-email"
          type="email"
          value={email}
          readOnly
          disabled
          className="min-h-11 w-full cursor-not-allowed rounded-lg border border-brand-border bg-brand-off-white px-3.5 text-sm text-brand-grey"
        />
      </div>

      <div>
        <label htmlFor="admin-profile-display-name" className="mb-1.5 block text-sm font-medium text-brand-black">
          Display name
        </label>
        <input
          id="admin-profile-display-name"
          type="text"
          maxLength={120}
          placeholder="e.g. Abhinav Sharma"
          value={displayName}
          onChange={(event) => setDisplayName(event.target.value)}
          disabled={pending}
          className={inputClass}
        />
        <p className="mt-1 text-xs text-brand-grey">Shown in the admin workspace and activity history.</p>
        {fieldErrors.displayName && <p className="mt-1 text-xs text-state-error">{fieldErrors.displayName}</p>}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-brand-blue px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-blue-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Saving…" : "Save profile"}
        </button>
        {message && <p role="status" className="text-sm font-medium text-state-success">{message}</p>}
        {error && <p role="alert" className="text-sm font-medium text-state-error">{error}</p>}
      </div>
    </form>
  );
}
