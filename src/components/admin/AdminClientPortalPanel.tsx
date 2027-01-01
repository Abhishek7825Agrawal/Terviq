"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";

type PortalUserSummary = {
  id: string;
  email: string;
  displayName: string | null;
  isActive: boolean;
  lastLoginAt: string | null;
};

const inputClass =
  "min-h-11 w-full rounded-lg border border-brand-border bg-white px-3.5 text-sm text-brand-black placeholder:text-brand-grey focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/15";

export function AdminClientPortalPanel({
  clientId,
  defaultEmail,
  defaultDisplayName,
  initialPortalUser,
}: {
  clientId: string;
  defaultEmail: string;
  defaultDisplayName: string;
  initialPortalUser: PortalUserSummary | null;
}) {
  const router = useRouter();
  const [portalUser, setPortalUser] = useState<PortalUserSummary | null>(initialPortalUser);
  const [email, setEmail] = useState(initialPortalUser?.email ?? defaultEmail);
  const [displayName, setDisplayName] = useState(initialPortalUser?.displayName ?? defaultDisplayName);
  const [isActive, setIsActive] = useState(initialPortalUser?.isActive ?? true);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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

    const isCreate = !portalUser;
    const payload = isCreate
      ? {
          email,
          displayName: displayName.trim() || null,
          initialPassword: password,
          isActive,
        }
      : {
          email,
          displayName: displayName.trim() || null,
          isActive,
          newPassword: password || null,
        };

    try {
      const response = await fetch(`/admin/clients/${encodeURIComponent(clientId)}/portal-access`, {
        method: isCreate ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        credentials: "same-origin",
        cache: "no-store",
      });
      const result: {
        ok?: boolean;
        error?: string;
        fieldErrors?: Record<string, string>;
        portalUser?: PortalUserSummary;
        sessionsRevoked?: boolean;
      } = await response.json();

      if (!response.ok || !result.ok || !result.portalUser) {
        setError(result.error ?? "Unable to save portal access.");
        setFieldErrors(result.fieldErrors ?? {});
        return;
      }

      setPortalUser(result.portalUser);
      setPassword("");
      setMessage(
        isCreate
          ? "Portal account provisioned. Share credentials securely with the client."
          : result.sessionsRevoked
            ? "Portal access updated and active client sessions revoked."
            : "Portal access updated.",
      );
      router.refresh();
    } catch {
      setError("Unable to save portal access. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-brand-grey">Portal status</span>
        {portalUser ? (
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
              portalUser.isActive
                ? "border-state-success-border bg-state-success-bg text-state-success"
                : "border-state-error-border bg-red-50 text-state-error"
            }`}
          >
            {portalUser.isActive ? "Active" : "Inactive"}
          </span>
        ) : (
          <span className="inline-flex items-center rounded-full border border-brand-border bg-brand-off-white px-2.5 py-0.5 text-xs font-semibold text-brand-grey">
            Not provisioned
          </span>
        )}
      </div>

      <form onSubmit={submit} className="space-y-3.5" aria-label="Manage client portal access">
        <div>
          <label htmlFor="portal-access-email" className="mb-1.5 block text-sm font-medium text-brand-black">
            Portal login email
          </label>
          <input
            id="portal-access-email"
            type="email"
            required
            maxLength={254}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={pending}
            className={inputClass}
          />
          {fieldErrors.email && <p className="mt-1 text-xs text-state-error">{fieldErrors.email}</p>}
        </div>

        <div>
          <label htmlFor="portal-access-display-name" className="mb-1.5 block text-sm font-medium text-brand-black">
            Display name (optional)
          </label>
          <input
            id="portal-access-display-name"
            type="text"
            maxLength={120}
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            disabled={pending}
            className={inputClass}
          />
          {fieldErrors.displayName && <p className="mt-1 text-xs text-state-error">{fieldErrors.displayName}</p>}
        </div>

        <div>
          <label htmlFor="portal-access-password" className="mb-1.5 block text-sm font-medium text-brand-black">
            {portalUser ? "Reset password (optional)" : "Temporary initial password"}
          </label>
          <div className="relative">
            <input
              id="portal-access-password"
              type={showPassword ? "text" : "password"}
              required={!portalUser}
              minLength={portalUser && !password ? undefined : 12}
              maxLength={1024}
              placeholder={portalUser ? "Leave blank to keep current password" : "Minimum 12 characters"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={pending}
              className={`${inputClass} pr-11`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-brand-grey hover:text-brand-black"
            >
              {showPassword ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
            </button>
          </div>
          {(fieldErrors.initialPassword || fieldErrors.newPassword) && (
            <p className="mt-1 text-xs text-state-error">
              {fieldErrors.initialPassword ?? fieldErrors.newPassword}
            </p>
          )}
        </div>

        <label className="flex items-center gap-2.5 text-sm text-brand-black">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(event) => setIsActive(event.target.checked)}
            disabled={pending}
            className="size-4 rounded border-brand-border accent-brand-blue"
          />
          Portal access active
        </label>

        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-brand-blue px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-blue-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Saving…" : portalUser ? "Update portal access" : "Provision portal access"}
        </button>

        {message && <p role="status" className="text-sm font-medium text-state-success">{message}</p>}
        {error && <p role="alert" className="text-sm font-medium text-state-error">{error}</p>}
      </form>
    </div>
  );
}
