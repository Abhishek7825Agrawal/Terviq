"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ENQUIRY_STATUS_LABELS, ENQUIRY_STATUSES, type EnquiryStatus } from "@/lib/admin/enquiry-status";

export function AdminStatusEditor({ enquiryNumber, initialStatus }: { enquiryNumber: string; initialStatus: EnquiryStatus }) {
  const router = useRouter();
  const [status, setStatus] = useState(initialStatus);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    setError("");
    try {
      const response = await fetch(`/admin/enquiries/${encodeURIComponent(enquiryNumber)}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
        credentials: "same-origin",
        cache: "no-store",
      });
      const result: { ok?: boolean; error?: string; changed?: boolean } = await response.json();
      if (!response.ok || !result.ok) {
        setError(result.error ?? "The status could not be updated.");
        return;
      }
      setMessage(result.changed ? "Status updated." : "Status is unchanged.");
      router.refresh();
    } catch {
      setError("The status could not be updated. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3" aria-label="Update enquiry status">
      <label htmlFor="enquiry-status" className="block text-sm font-medium text-brand-black">Update status</label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <select
          id="enquiry-status"
          value={status}
          onChange={(event) => setStatus(event.target.value as EnquiryStatus)}
          disabled={pending}
          className="min-h-11 w-full rounded-lg border border-brand-border bg-white px-3.5 text-sm text-brand-black focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/15 sm:flex-1"
        >
          {ENQUIRY_STATUSES.map((value) => <option key={value} value={value}>{ENQUIRY_STATUS_LABELS[value]}</option>)}
        </select>
        <button type="submit" disabled={pending} className="min-h-11 rounded-lg bg-brand-blue px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-blue-hover disabled:cursor-not-allowed disabled:opacity-60">
          {pending ? "Saving…" : "Save status"}
        </button>
      </div>
      {message && <p role="status" className="text-sm font-medium text-state-success">{message}</p>}
      {error && <p role="alert" className="text-sm font-medium text-state-error">{error}</p>}
    </form>
  );
}
