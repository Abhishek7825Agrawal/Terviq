"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";

const inputClass =
  "min-h-11 w-full rounded-lg border border-brand-border bg-white py-2.5 pl-3.5 pr-11 text-sm text-brand-black placeholder:text-brand-grey focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/15";

function PortalPasswordInput({
  id,
  label,
  value,
  onChange,
  disabled,
  autoComplete,
  error,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
  autoComplete: string;
  error?: string;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-brand-black">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          required
          autoComplete={autoComplete}
          maxLength={1024}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          disabled={disabled}
          className={inputClass}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={visible}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-brand-grey hover:text-brand-black"
        >
          {visible ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
        </button>
      </div>
      {error && <p className="mt-1 text-xs text-state-error">{error}</p>}
    </div>
  );
}

export function PortalPasswordForm() {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");
    setFieldErrors({});

    if (newPassword.length < 12) {
      setFieldErrors({ newPassword: "New password must be at least 12 characters." });
      return;
    }
    if (newPassword !== confirmPassword) {
      setFieldErrors({ confirmPassword: "New password and confirmation do not match." });
      return;
    }

    setPending(true);
    try {
      const response = await fetch("/portal/settings/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
        credentials: "same-origin",
        cache: "no-store",
      });
      const result: { ok?: boolean; error?: string; fieldErrors?: Record<string, string> } = await response.json();
      if (!response.ok || !result.ok) {
        setError(result.error ?? "Unable to update password.");
        setFieldErrors(result.fieldErrors ?? {});
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setMessage("Password updated. Your active session was rotated and other sessions were signed out.");
      router.refresh();
    } catch {
      setError("Unable to update password. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4" aria-label="Change portal password">
      <PortalPasswordInput
        id="portal-current-password"
        label="Current password"
        value={currentPassword}
        onChange={setCurrentPassword}
        disabled={pending}
        autoComplete="current-password"
        error={fieldErrors.currentPassword}
      />
      <PortalPasswordInput
        id="portal-new-password"
        label="New password"
        value={newPassword}
        onChange={setNewPassword}
        disabled={pending}
        autoComplete="new-password"
        error={fieldErrors.newPassword}
      />
      <p className="-mt-2 text-xs text-brand-grey">Minimum 12 characters. Changing your password revokes all other active sessions.</p>
      <PortalPasswordInput
        id="portal-confirm-password"
        label="Confirm new password"
        value={confirmPassword}
        onChange={setConfirmPassword}
        disabled={pending}
        autoComplete="new-password"
        error={fieldErrors.confirmPassword}
      />

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-brand-blue px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-blue-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Updating…" : "Change password"}
        </button>
        {message && <p role="status" className="text-sm font-medium text-state-success">{message}</p>}
        {error && <p role="alert" className="text-sm font-medium text-state-error">{error}</p>}
      </div>
    </form>
  );
}
