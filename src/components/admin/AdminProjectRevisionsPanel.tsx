"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { RevisionStatusBadge } from "@/components/admin/AdminDeliveryBadges";
import {
  REVISION_REQUEST_LABELS,
  REVISION_REQUEST_STATUSES,
  type RevisionRequestStatus,
} from "@/lib/admin/delivery-status";

export type AdminRevisionItem = {
  id: string;
  description: string;
  status: RevisionRequestStatus;
  adminResponse: string | null;
  createdAt: string;
  resolvedAt: string | null;
  deliverable: {
    id: string;
    title: string;
    deliverableKey: string;
    version: number;
  } | null;
  clientUser: {
    email: string;
    displayName: string | null;
  } | null;
};

function dateTime(value: string) {
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

function RevisionRow({
  projectId,
  revision,
}: {
  projectId: string;
  revision: AdminRevisionItem;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<"IN_REVIEW" | "RESOLVED" | "DECLINED">(
    revision.status === "OPEN" ? "IN_REVIEW" : revision.status,
  );
  const [adminResponse, setAdminResponse] = useState(revision.adminResponse ?? "");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    setError("");
    try {
      const response = await fetch(
        `/admin/projects/${encodeURIComponent(projectId)}/revisions/${encodeURIComponent(revision.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            status,
            adminResponse: adminResponse.trim() || null,
          }),
          credentials: "same-origin",
          cache: "no-store",
        },
      );
      const result: { ok?: boolean; error?: string } = await response.json();
      if (!response.ok || !result.ok) {
        setError(result.error ?? "Unable to update revision request.");
        return;
      }
      setMessage("Revision request updated.");
      router.refresh();
    } catch {
      setError("Unable to update revision request.");
    } finally {
      setPending(false);
    }
  }

  return (
    <li className="rounded-xl border border-brand-border bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-brand-black">
            {revision.deliverable
              ? `${revision.deliverable.title} (v${revision.deliverable.version})`
              : "Deliverable"}
          </p>
          <p className="mt-0.5 text-xs text-brand-grey">
            Submitted {dateTime(revision.createdAt)}
            {revision.clientUser ? ` by ${revision.clientUser.displayName || revision.clientUser.email}` : ""}
          </p>
        </div>
        <RevisionStatusBadge status={revision.status} />
      </div>

      <p className="mt-2.5 whitespace-pre-wrap text-sm text-brand-black">{revision.description}</p>

      <form onSubmit={submit} className="mt-4 space-y-3 border-t border-brand-border pt-3.5">
        <div className="grid gap-3 sm:grid-cols-[200px_minmax(0,1fr)]">
          <div>
            <label className="mb-1 block text-xs font-medium text-brand-black">Update status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as "IN_REVIEW" | "RESOLVED" | "DECLINED")}
              disabled={pending}
              className="min-h-10 w-full rounded-lg border border-brand-border bg-white px-3 text-sm text-brand-black focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/15"
            >
              <option value="IN_REVIEW">In review</option>
              <option value="RESOLVED">Resolved</option>
              <option value="DECLINED">Declined</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-brand-black">Admin response (visible to client)</label>
            <input
              type="text"
              maxLength={5000}
              placeholder="Explain resolution or next version details"
              value={adminResponse}
              onChange={(e) => setAdminResponse(e.target.value)}
              disabled={pending}
              className="min-h-10 w-full rounded-lg border border-brand-border bg-white px-3 text-sm text-brand-black focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/15"
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={pending}
            className="inline-flex min-h-9 items-center rounded-lg bg-brand-blue px-4 text-xs font-semibold text-white hover:bg-brand-blue-hover disabled:opacity-60"
          >
            {pending ? "Saving…" : "Save response"}
          </button>
          {message && <p role="status" className="text-xs font-medium text-state-success">{message}</p>}
          {error && <p role="alert" className="text-xs font-medium text-state-error">{error}</p>}
        </div>
      </form>
    </li>
  );
}

export function AdminProjectRevisionsPanel({
  projectId,
  revisions,
}: {
  projectId: string;
  revisions: AdminRevisionItem[];
}) {
  const [filter, setFilter] = useState<RevisionRequestStatus | "ALL">("ALL");
  const filtered = filter === "ALL" ? revisions : revisions.filter((r) => r.status === filter);

  return (
    <section id="revisions" className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-6" aria-labelledby="admin-revisions-heading">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="admin-revisions-heading" className="text-lg font-semibold text-brand-black">Revision requests</h2>
          <p className="mt-1 text-sm text-brand-grey">Review client feedback and publish updated deliverable versions.</p>
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="admin-rev-filter" className="text-xs font-semibold text-brand-grey">Status</label>
          <select
            id="admin-rev-filter"
            value={filter}
            onChange={(e) => setFilter(e.target.value as RevisionRequestStatus | "ALL")}
            className="min-h-9 rounded-lg border border-brand-border bg-white px-3 text-xs font-semibold text-brand-black focus:border-brand-blue focus:outline-none"
          >
            <option value="ALL">All ({revisions.length})</option>
            {REVISION_REQUEST_STATUSES.map((s) => (
              <option key={s} value={s}>{REVISION_REQUEST_LABELS[s]}</option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-brand-border bg-brand-off-white/60 px-5 py-8 text-center">
          <p className="font-medium text-brand-black">No revision requests</p>
          <p className="mt-1 text-sm text-brand-grey">Client revision requests for this project will appear here.</p>
        </div>
      ) : (
        <ul className="mt-4 space-y-3">
          {filtered.map((rev) => (
            <RevisionRow key={rev.id} projectId={projectId} revision={rev} />
          ))}
        </ul>
      )}
    </section>
  );
}
