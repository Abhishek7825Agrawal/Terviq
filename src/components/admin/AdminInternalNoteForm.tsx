"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export function AdminInternalNoteForm({ enquiryNumber }: { enquiryNumber: string }) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    setError("");
    try {
      const response = await fetch(`/admin/enquiries/${encodeURIComponent(enquiryNumber)}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body }),
        credentials: "same-origin",
        cache: "no-store",
      });
      const result: { ok?: boolean; error?: string } = await response.json();
      if (!response.ok || !result.ok) {
        setError(result.error ?? "The note could not be saved.");
        return;
      }
      setBody("");
      setMessage("Private note added.");
      router.refresh();
    } catch {
      setError("The note could not be saved. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-4 space-y-3" aria-label="Add an internal note">
      <label htmlFor="internal-note" className="block text-sm font-medium text-brand-black">Add a private note</label>
      <textarea
        id="internal-note"
        value={body}
        onChange={(event) => setBody(event.target.value)}
        maxLength={5_000}
        required
        rows={4}
        placeholder="Add context for the Terviq team…"
        className="min-h-28 w-full resize-y rounded-lg border border-brand-border bg-white px-3 py-2.5 text-sm leading-6 text-brand-black placeholder:text-brand-grey focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/15"
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-brand-grey">Visible to authenticated admins only.</p>
        <button type="submit" disabled={pending || !body.trim()} className="min-h-10 rounded-lg bg-brand-blue px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-blue-hover disabled:cursor-not-allowed disabled:opacity-60">
          {pending ? "Saving…" : "Add note"}
        </button>
      </div>
      {message && <p role="status" className="text-sm font-medium text-state-success">{message}</p>}
      {error && <p role="alert" className="text-sm font-medium text-state-error">{error}</p>}
    </form>
  );
}
