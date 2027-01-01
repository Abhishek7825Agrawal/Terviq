"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { DeliverableReviewBadge } from "@/components/admin/AdminDeliveryBadges";
import type { DeliverableReviewStatus, RevisionRequestStatus } from "@/lib/admin/delivery-status";

export type PortalDeliverableItem = {
  id: string;
  deliverableKey: string;
  version: number;
  title: string;
  description: string | null;
  milestoneId: string | null;
  reviewStatus: DeliverableReviewStatus;
  reviewedAt: string | null;
};

export type PortalRevisionSummary = {
  id: string;
  deliverableId: string;
  status: RevisionRequestStatus;
};

type MilestoneSummary = { id: string; title: string };

function PortalDeliverableCard({
  projectId,
  versions,
  milestones,
  activeRevisionsByDeliverable,
}: {
  projectId: string;
  versions: PortalDeliverableItem[];
  milestones: MilestoneSummary[];
  activeRevisionsByDeliverable: Set<string>;
}) {
  const router = useRouter();
  const latest = versions[0];
  const [confirmApprove, setConfirmApprove] = useState(false);
  const [showRevisionForm, setShowRevisionForm] = useState(false);
  const [description, setDescription] = useState("");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const milestoneMap = new Map(milestones.map((m) => [m.id, m.title]));
  const hasActiveRevision = activeRevisionsByDeliverable.has(latest.id);
  const isApproved = latest.reviewStatus === "APPROVED";
  const canApprove = !isApproved;
  const canRequestRevision = !isApproved && !hasActiveRevision;

  async function handleApprove() {
    setPending(true);
    setMessage("");
    setError("");
    try {
      const response = await fetch(
        `/portal/projects/${encodeURIComponent(projectId)}/deliverables/${encodeURIComponent(latest.id)}/approve`,
        {
          method: "POST",
          credentials: "same-origin",
          cache: "no-store",
        },
      );
      const result: { ok?: boolean; error?: string } = await response.json();
      if (!response.ok || !result.ok) {
        setError(result.error ?? "Unable to approve deliverable.");
        setConfirmApprove(false);
        return;
      }
      setConfirmApprove(false);
      setMessage("Deliverable approved.");
      router.refresh();
    } catch {
      setError("Unable to approve deliverable.");
      setConfirmApprove(false);
    } finally {
      setPending(false);
    }
  }

  async function handleRevision(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    setError("");
    try {
      const response = await fetch(
        `/portal/projects/${encodeURIComponent(projectId)}/deliverables/${encodeURIComponent(latest.id)}/revisions`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ description }),
          credentials: "same-origin",
          cache: "no-store",
        },
      );
      const result: { ok?: boolean; error?: string } = await response.json();
      if (!response.ok || !result.ok) {
        setError(result.error ?? "Unable to submit revision request.");
        return;
      }
      setDescription("");
      setShowRevisionForm(false);
      setMessage("Revision request submitted.");
      router.refresh();
    } catch {
      setError("Unable to submit revision request.");
    } finally {
      setPending(false);
    }
  }

  return (
    <li className="rounded-xl border border-brand-border bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-brand-off-white px-2 py-0.5 text-xs font-semibold tabular-nums text-brand-black">
              v{latest.version}
            </span>
            <p className="text-sm font-semibold text-brand-black">{latest.title}</p>
            <DeliverableReviewBadge status={latest.reviewStatus} />
          </div>
          {latest.milestoneId && milestoneMap.get(latest.milestoneId) && (
            <p className="mt-1 text-xs text-brand-grey">
              Milestone: {milestoneMap.get(latest.milestoneId)}
            </p>
          )}
          {latest.description && (
            <p className="mt-2 whitespace-pre-wrap text-sm text-brand-grey">{latest.description}</p>
          )}
        </div>
      </div>

      {(canApprove || canRequestRevision) && (
        <div className="mt-4 space-y-3 border-t border-brand-border pt-3.5">
          {!confirmApprove ? (
            <div className="flex flex-wrap gap-2">
              {canApprove && (
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => {
                    setConfirmApprove(true);
                    setShowRevisionForm(false);
                    setError("");
                  }}
                  className="inline-flex min-h-10 items-center rounded-lg bg-brand-blue px-4 text-xs font-semibold text-white hover:bg-brand-blue-hover disabled:opacity-60"
                >
                  Approve deliverable
                </button>
              )}
              {canRequestRevision && (
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => {
                    setShowRevisionForm((prev) => !prev);
                    setConfirmApprove(false);
                    setError("");
                  }}
                  className="inline-flex min-h-10 items-center rounded-lg border border-brand-border px-4 text-xs font-semibold text-brand-black hover:border-brand-blue hover:text-brand-blue disabled:opacity-60"
                >
                  {showRevisionForm ? "Cancel revision" : "Request revision"}
                </button>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-brand-border bg-brand-off-white p-3.5">
              <p className="text-sm font-medium text-brand-black">
                Confirm approval of <strong>{latest.title} (v{latest.version})</strong>?
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={pending}
                  onClick={handleApprove}
                  className="inline-flex min-h-9 items-center rounded-lg bg-brand-blue px-4 text-xs font-semibold text-white hover:bg-brand-blue-hover disabled:opacity-60"
                >
                  {pending ? "Approving…" : "Confirm approval"}
                </button>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => setConfirmApprove(false)}
                  className="inline-flex min-h-9 items-center rounded-lg border border-brand-border bg-white px-4 text-xs font-semibold text-brand-black"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {showRevisionForm && canRequestRevision && (
            <form onSubmit={handleRevision} className="space-y-3 rounded-xl border border-brand-border bg-brand-off-white p-3.5">
              <label htmlFor={`rev-${latest.id}`} className="block text-xs font-semibold text-brand-black">
                Describe the requested changes (minimum 10 characters)
              </label>
              <textarea
                id={`rev-${latest.id}`}
                required
                minLength={10}
                maxLength={5000}
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={pending}
                className="w-full rounded-lg border border-brand-border bg-white px-3 py-2 text-sm text-brand-black focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/15"
              />
              <button
                type="submit"
                disabled={pending}
                className="inline-flex min-h-9 items-center rounded-lg bg-brand-blue px-4 text-xs font-semibold text-white hover:bg-brand-blue-hover disabled:opacity-60"
              >
                {pending ? "Submitting…" : "Submit revision request"}
              </button>
            </form>
          )}
        </div>
      )}

      {message && <p role="status" className="mt-3 text-xs font-medium text-state-success">{message}</p>}
      {error && <p role="alert" className="mt-3 text-xs font-medium text-state-error">{error}</p>}

      {versions.length > 1 && (
        <div className="mt-3 border-t border-brand-border pt-2.5">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-grey">Version history</p>
          <ul className="mt-1.5 space-y-1 text-xs text-brand-grey">
            {versions.map((v) => (
              <li key={v.id} className="flex flex-wrap items-center justify-between gap-2">
                <span>
                  <strong className="text-brand-black">v{v.version}</strong> · {v.title}
                </span>
                <DeliverableReviewBadge status={v.reviewStatus} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </li>
  );
}

export function PortalDeliverablesPanel({
  projectId,
  deliverables,
  milestones,
  revisions,
}: {
  projectId: string;
  deliverables: PortalDeliverableItem[];
  milestones: MilestoneSummary[];
  revisions: PortalRevisionSummary[];
}) {
  const activeRevisionsByDeliverable = new Set(
    revisions
      .filter((r) => r.status === "OPEN" || r.status === "IN_REVIEW")
      .map((r) => r.deliverableId),
  );

  const grouped = new Map<string, PortalDeliverableItem[]>();
  for (const item of deliverables) {
    const list = grouped.get(item.deliverableKey) ?? [];
    list.push(item);
    grouped.set(item.deliverableKey, list);
  }
  const groups = Array.from(grouped.values()).map((list) =>
    [...list].sort((a, b) => b.version - a.version),
  );

  if (groups.length === 0) {
    return (
      <div className="mt-4 rounded-xl border border-dashed border-brand-border bg-brand-off-white/60 px-5 py-8 text-center">
        <p className="font-medium text-brand-black">No deliverables published yet</p>
        <p className="mt-1 text-sm text-brand-grey">Deliverables published for your review will appear here.</p>
      </div>
    );
  }

  return (
    <ul className="mt-4 space-y-3">
      {groups.map((versions) => (
        <PortalDeliverableCard
          key={versions[0].deliverableKey}
          projectId={projectId}
          versions={versions}
          milestones={milestones}
          activeRevisionsByDeliverable={activeRevisionsByDeliverable}
        />
      ))}
    </ul>
  );
}
