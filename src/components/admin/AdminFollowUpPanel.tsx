"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { CalendarCheck2, CalendarClock } from "lucide-react";

export type AdminFollowUpItem = {
  id: string;
  scheduledFor: string;
  createdAt: string;
  createdBy: string;
  completedAt: string | null;
  completedBy: string | null;
};

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export function AdminFollowUpPanel({ enquiryNumber, followUps }: { enquiryNumber: string; followUps: AdminFollowUpItem[] }) {
  const router = useRouter();
  const [scheduledFor, setScheduledFor] = useState("");
  const [pending, setPending] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const pendingFollowUps = followUps.filter((item) => !item.completedAt);
  const completedFollowUps = followUps.filter((item) => Boolean(item.completedAt));

  async function schedule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    setError("");
    try {
      const value = new Date(scheduledFor);
      if (!Number.isFinite(value.getTime())) {
        setError("Choose a valid date and time.");
        return;
      }
      const response = await fetch(`/admin/enquiries/${encodeURIComponent(enquiryNumber)}/follow-ups`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scheduledFor: value.toISOString() }),
        credentials: "same-origin",
        cache: "no-store",
      });
      const result: { ok?: boolean; error?: string; changed?: boolean } = await response.json();
      if (!response.ok || !result.ok) {
        setError(result.error ?? "The follow-up could not be scheduled.");
        return;
      }
      setScheduledFor("");
      setMessage("Follow-up scheduled.");
      router.refresh();
    } catch {
      setError("The follow-up could not be scheduled. Please try again.");
    } finally {
      setPending(false);
    }
  }

  async function complete(id: string) {
    setPendingId(id);
    setMessage("");
    setError("");
    try {
      const response = await fetch(`/admin/enquiries/${encodeURIComponent(enquiryNumber)}/follow-ups/${encodeURIComponent(id)}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
        credentials: "same-origin",
        cache: "no-store",
      });
      const result: { ok?: boolean; error?: string; changed?: boolean } = await response.json();
      if (!response.ok || !result.ok) {
        setError(result.error ?? "The follow-up could not be completed.");
        return;
      }
      setMessage(result.changed ? "Follow-up marked complete." : "This follow-up was already complete.");
      router.refresh();
    } catch {
      setError("The follow-up could not be completed. Please try again.");
    } finally {
      setPendingId(null);
    }
  }

  return (
    <div className="space-y-5">
      <form onSubmit={schedule} className="space-y-3" aria-label="Schedule a follow-up">
        <label htmlFor="follow-up-date" className="block text-sm font-medium text-brand-black">Next follow-up</label>
        <input
          id="follow-up-date"
          type="datetime-local"
          value={scheduledFor}
          onChange={(event) => setScheduledFor(event.target.value)}
          required
          className="min-h-11 w-full rounded-lg border border-brand-border bg-white px-3 text-sm text-brand-black focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/15"
        />
        <button type="submit" disabled={pending || !scheduledFor} className="min-h-10 w-full rounded-lg border border-brand-blue px-4 text-sm font-semibold text-brand-blue transition-colors hover:bg-brand-blue/5 disabled:cursor-not-allowed disabled:opacity-60">
          {pending ? "Scheduling…" : "Schedule follow-up"}
        </button>
      </form>

      <div className="space-y-4">
        <section aria-labelledby="pending-follow-ups-heading">
          <h3 id="pending-follow-ups-heading" className="text-sm font-semibold text-brand-black">Pending</h3>
          {pendingFollowUps.length ? (
            <ul className="mt-2 space-y-2">
              {pendingFollowUps.map((item) => (
                <li key={item.id} className="rounded-lg border border-brand-border bg-brand-off-white/50 p-3">
                  <div className="flex items-start gap-2">
                    <CalendarClock aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-blue" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-brand-black">{formatDateTime(item.scheduledFor)}</p>
                      <p className="mt-1 text-xs text-brand-grey">Added by {item.createdBy}</p>
                    </div>
                  </div>
                  <button type="button" onClick={() => void complete(item.id)} disabled={pendingId === item.id} className="mt-3 min-h-9 rounded-md px-2 text-xs font-semibold text-brand-blue hover:bg-brand-blue/5 disabled:opacity-60">
                    {pendingId === item.id ? "Saving…" : "Mark complete"}
                  </button>
                </li>
              ))}
            </ul>
          ) : <p className="mt-2 text-sm text-brand-grey">No pending follow-ups.</p>}
        </section>

        <section aria-labelledby="completed-follow-ups-heading">
          <h3 id="completed-follow-ups-heading" className="text-sm font-semibold text-brand-black">Completed</h3>
          {completedFollowUps.length ? (
            <ul className="mt-2 space-y-2">
              {completedFollowUps.map((item) => (
                <li key={item.id} className="rounded-lg border border-brand-border p-3">
                  <div className="flex items-start gap-2">
                    <CalendarCheck2 aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-state-success" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-brand-black">{formatDateTime(item.scheduledFor)}</p>
                      <p className="mt-1 text-xs text-brand-grey">Completed {item.completedAt ? formatDateTime(item.completedAt) : ""}{item.completedBy ? ` by ${item.completedBy}` : ""}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : <p className="mt-2 text-sm text-brand-grey">No completed follow-ups.</p>}
        </section>
      </div>
      {message && <p role="status" className="text-sm font-medium text-state-success">{message}</p>}
      {error && <p role="alert" className="text-sm font-medium text-state-error">{error}</p>}
    </div>
  );
}
