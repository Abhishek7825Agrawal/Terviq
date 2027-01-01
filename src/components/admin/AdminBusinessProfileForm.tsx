"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type BusinessProfileInitial = {
  businessName: string;
  tagline: string | null;
  contactEmail: string;
  contactPhone: string;
  website: string | null;
  address: string | null;
  description: string | null;
};

const inputClass =
  "min-h-11 w-full rounded-lg border border-brand-border bg-white px-3.5 text-sm text-brand-black placeholder:text-brand-grey focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/15";

export function AdminBusinessProfileForm({
  initialProfile,
}: {
  initialProfile: BusinessProfileInitial | null;
}) {
  const router = useRouter();
  const [businessName, setBusinessName] = useState(initialProfile?.businessName ?? "");
  const [tagline, setTagline] = useState(initialProfile?.tagline ?? "");
  const [contactEmail, setContactEmail] = useState(initialProfile?.contactEmail ?? "");
  const [contactPhone, setContactPhone] = useState(initialProfile?.contactPhone ?? "");
  const [website, setWebsite] = useState(initialProfile?.website ?? "");
  const [address, setAddress] = useState(initialProfile?.address ?? "");
  const [description, setDescription] = useState(initialProfile?.description ?? "");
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
      const response = await fetch("/admin/settings/business/update", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessName,
          tagline: tagline.trim() || null,
          contactEmail,
          contactPhone,
          website: website.trim() || null,
          address: address.trim() || null,
          description: description.trim() || null,
        }),
        credentials: "same-origin",
        cache: "no-store",
      });
      const result: { ok?: boolean; error?: string; fieldErrors?: Record<string, string> } = await response.json();
      if (!response.ok || !result.ok) {
        setError(result.error ?? "Unable to save business profile.");
        setFieldErrors(result.fieldErrors ?? {});
        return;
      }
      setMessage("Business profile saved.");
      router.refresh();
    } catch {
      setError("Unable to save business profile. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4" aria-label="Business profile settings">
      {!initialProfile && (
        <div className="rounded-xl border border-brand-blue/20 bg-brand-blue/5 px-4 py-3 text-sm text-brand-black">
          No business profile has been configured yet. Complete the details below to save your internal business profile.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="business-name" className="mb-1.5 block text-sm font-medium text-brand-black">
            Business name
          </label>
          <input
            id="business-name"
            type="text"
            required
            maxLength={160}
            placeholder="Terviq Technologies"
            value={businessName}
            onChange={(event) => setBusinessName(event.target.value)}
            disabled={pending}
            className={inputClass}
          />
          {fieldErrors.businessName && <p className="mt-1 text-xs text-state-error">{fieldErrors.businessName}</p>}
        </div>
        <div>
          <label htmlFor="business-tagline" className="mb-1.5 block text-sm font-medium text-brand-black">
            Tagline (optional)
          </label>
          <input
            id="business-tagline"
            type="text"
            maxLength={240}
            placeholder="Innovating Technology. Securing Tomorrow."
            value={tagline}
            onChange={(event) => setTagline(event.target.value)}
            disabled={pending}
            className={inputClass}
          />
          {fieldErrors.tagline && <p className="mt-1 text-xs text-state-error">{fieldErrors.tagline}</p>}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="business-email" className="mb-1.5 block text-sm font-medium text-brand-black">
            Contact email
          </label>
          <input
            id="business-email"
            type="email"
            required
            maxLength={254}
            placeholder="contact@terviq.com"
            value={contactEmail}
            onChange={(event) => setContactEmail(event.target.value)}
            disabled={pending}
            className={inputClass}
          />
          {fieldErrors.contactEmail && <p className="mt-1 text-xs text-state-error">{fieldErrors.contactEmail}</p>}
        </div>
        <div>
          <label htmlFor="business-phone" className="mb-1.5 block text-sm font-medium text-brand-black">
            Contact phone
          </label>
          <input
            id="business-phone"
            type="tel"
            required
            maxLength={30}
            placeholder="+91 98765 43210"
            value={contactPhone}
            onChange={(event) => setContactPhone(event.target.value)}
            disabled={pending}
            className={inputClass}
          />
          {fieldErrors.contactPhone && <p className="mt-1 text-xs text-state-error">{fieldErrors.contactPhone}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="business-website" className="mb-1.5 block text-sm font-medium text-brand-black">
          Website (optional)
        </label>
        <input
          id="business-website"
          type="url"
          maxLength={2048}
          placeholder="https://terviq.com"
          value={website}
          onChange={(event) => setWebsite(event.target.value)}
          disabled={pending}
          className={inputClass}
        />
        {fieldErrors.website && <p className="mt-1 text-xs text-state-error">{fieldErrors.website}</p>}
      </div>

      <div>
        <label htmlFor="business-address" className="mb-1.5 block text-sm font-medium text-brand-black">
          Business address (optional)
        </label>
        <textarea
          id="business-address"
          rows={2}
          maxLength={500}
          value={address}
          onChange={(event) => setAddress(event.target.value)}
          disabled={pending}
          className="w-full rounded-lg border border-brand-border bg-white px-3.5 py-2.5 text-sm text-brand-black placeholder:text-brand-grey focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/15"
        />
        {fieldErrors.address && <p className="mt-1 text-xs text-state-error">{fieldErrors.address}</p>}
      </div>

      <div>
        <label htmlFor="business-description" className="mb-1.5 block text-sm font-medium text-brand-black">
          Business description (optional)
        </label>
        <textarea
          id="business-description"
          rows={3}
          maxLength={2000}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          disabled={pending}
          className="w-full rounded-lg border border-brand-border bg-white px-3.5 py-2.5 text-sm text-brand-black placeholder:text-brand-grey focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/15"
        />
        {fieldErrors.description && <p className="mt-1 text-xs text-state-error">{fieldErrors.description}</p>}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-brand-blue px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-blue-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Saving…" : "Save business profile"}
        </button>
        {message && <p role="status" className="text-sm font-medium text-state-success">{message}</p>}
        {error && <p role="alert" className="text-sm font-medium text-state-error">{error}</p>}
      </div>
    </form>
  );
}
