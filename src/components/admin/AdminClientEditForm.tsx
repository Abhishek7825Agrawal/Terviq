"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type EditableClient = {
  id: string;
  name: string;
  primaryContactName: string;
  email: string;
  phone: string;
  website: string | null;
};

const inputClass =
  "min-h-11 w-full rounded-lg border border-brand-border bg-white px-3.5 text-sm text-brand-black placeholder:text-brand-grey focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/15";

export function AdminClientEditForm({ client }: { client: EditableClient }) {
  const router = useRouter();
  const [name, setName] = useState(client.name);
  const [primaryContactName, setPrimaryContactName] = useState(client.primaryContactName);
  const [email, setEmail] = useState(client.email);
  const [phone, setPhone] = useState(client.phone);
  const [website, setWebsite] = useState(client.website ?? "");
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
      const response = await fetch(`/admin/clients/${encodeURIComponent(client.id)}/update`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          primaryContactName,
          email,
          phone,
          website: website.trim() || null,
        }),
        credentials: "same-origin",
        cache: "no-store",
      });
      const result: {
        ok?: boolean;
        error?: string;
        fieldErrors?: Record<string, string>;
      } = await response.json();

      if (!response.ok || !result.ok) {
        setError(result.error ?? "Unable to update client details.");
        setFieldErrors(result.fieldErrors ?? {});
        return;
      }

      setMessage("Client details updated.");
      router.refresh();
    } catch {
      setError("Unable to update client details. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-4 space-y-4" aria-label="Edit client details">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="client-name" className="mb-1.5 block text-sm font-medium text-brand-black">
            Client / company name
          </label>
          <input
            id="client-name"
            type="text"
            required
            maxLength={160}
            value={name}
            onChange={(event) => setName(event.target.value)}
            disabled={pending}
            className={inputClass}
          />
          {fieldErrors.name && <p className="mt-1 text-xs text-state-error">{fieldErrors.name}</p>}
        </div>
        <div>
          <label htmlFor="client-contact" className="mb-1.5 block text-sm font-medium text-brand-black">
            Primary contact name
          </label>
          <input
            id="client-contact"
            type="text"
            required
            maxLength={120}
            value={primaryContactName}
            onChange={(event) => setPrimaryContactName(event.target.value)}
            disabled={pending}
            className={inputClass}
          />
          {fieldErrors.primaryContactName && (
            <p className="mt-1 text-xs text-state-error">{fieldErrors.primaryContactName}</p>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="client-email" className="mb-1.5 block text-sm font-medium text-brand-black">
            Email address
          </label>
          <input
            id="client-email"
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
          <label htmlFor="client-phone" className="mb-1.5 block text-sm font-medium text-brand-black">
            Phone number
          </label>
          <input
            id="client-phone"
            type="tel"
            required
            maxLength={30}
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            disabled={pending}
            className={inputClass}
          />
          {fieldErrors.phone && <p className="mt-1 text-xs text-state-error">{fieldErrors.phone}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="client-website" className="mb-1.5 block text-sm font-medium text-brand-black">
          Website (optional)
        </label>
        <input
          id="client-website"
          type="url"
          maxLength={2048}
          placeholder="https://example.com"
          value={website}
          onChange={(event) => setWebsite(event.target.value)}
          disabled={pending}
          className={inputClass}
        />
        {fieldErrors.website && <p className="mt-1 text-xs text-state-error">{fieldErrors.website}</p>}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-brand-blue px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-blue-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Saving…" : "Save client details"}
        </button>
        {message && <p role="status" className="text-sm font-medium text-state-success">{message}</p>}
        {error && <p role="alert" className="text-sm font-medium text-state-error">{error}</p>}
      </div>
    </form>
  );
}
