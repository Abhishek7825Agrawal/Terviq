"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { DeliverableReviewBadge } from "@/components/admin/AdminDeliveryBadges";
import type { DeliverableReviewStatus } from "@/lib/admin/delivery-status";

export type AdminDeliverableItem = {
  id: string;
  deliverableKey: string;
  version: number;
  title: string;
  description: string | null;
  milestoneId: string | null;
  reviewStatus: DeliverableReviewStatus;
  reviewedAt: string | null;
  createdAt: string;
};

type MilestoneOption = { id: string; title: string };

const inputClass =
  "min-h-10 w-full rounded-lg border border-brand-border bg-white px-3 text-sm text-brand-black placeholder:text-brand-grey focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/15";

function DeliverableGroupCard({
  projectId,
  versions,
  milestones,
}: {
  projectId: string;
  versions: AdminDeliverableItem[];
  milestones: MilestoneOption[];
}) {
  const router = useRouter();
  const latest = versions[0];
  const [mode, setMode] = useState<"none" | "edit" | "new-version">("none");
  const [title, setTitle] = useState(latest.title);
  const [description, setDescription] = useState(latest.description ?? "");
  const [milestoneId, setMilestoneId] = useState(latest.milestoneId ?? "");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const milestoneMap = new Map(milestones.map((m) => [m.id, m.title]));

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const isNewVersion = mode === "new-version";
    const url = isNewVersion
      ? `/admin/projects/${encodeURIComponent(projectId)}/deliverables`
      : `/admin/projects/${encodeURIComponent(projectId)}/deliverables/${encodeURIComponent(latest.id)}`;
    const body = isNewVersion
      ? {
          title,
          description: description.trim() || null,
          milestoneId: milestoneId || null,
          deliverableKey: latest.deliverableKey,
        }
      : {
          title,
          description: description.trim() || null,
          milestoneId: milestoneId || null,
        };

    try {
      const response = await fetch(url, {
        method: isNewVersion ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        credentials: "same-origin",
        cache: "no-store",
      });
      const result: { ok?: boolean; error?: string } = await response.json();
      if (!response.ok || !result.ok) {
        setError(result.error ?? "Unable to save deliverable.");
        return;
      }
      setMode("none");
      router.refresh();
    } catch {
      setError("Unable to save deliverable.");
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
          <p className="mt-1 text-xs text-brand-grey">
            Key: {latest.deliverableKey}
            {latest.milestoneId && milestoneMap.get(latest.milestoneId)
              ? ` · Milestone: ${milestoneMap.get(latest.milestoneId)}`
              : ""}
          </p>
          {latest.description && <p className="mt-1.5 text-sm text-brand-grey">{latest.description}</p>}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setTitle(latest.title);
              setDescription(latest.description ?? "");
              setMilestoneId(latest.milestoneId ?? "");
              setMode((m) => (m === "edit" ? "none" : "edit"));
            }}
            className="inline-flex min-h-9 items-center rounded-lg border border-brand-border px-3 text-xs font-semibold text-brand-black hover:border-brand-blue hover:text-brand-blue"
          >
            {mode === "edit" ? "Close" : "Edit metadata"}
          </button>
          <button
            type="button"
            onClick={() => {
              setTitle(latest.title);
              setDescription("");
              setMilestoneId(latest.milestoneId ?? "");
              setMode((m) => (m === "new-version" ? "none" : "new-version"));
            }}
            className="inline-flex min-h-9 items-center rounded-lg border border-brand-blue/30 bg-brand-blue/5 px-3 text-xs font-semibold text-brand-blue hover:bg-brand-blue/10"
          >
            {mode === "new-version" ? "Close" : `New version (v${latest.version + 1})`}
          </button>
        </div>
      </div>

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

      {mode !== "none" && (
        <form onSubmit={submit} className="mt-4 space-y-3 border-t border-brand-border pt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-blue">
            {mode === "new-version" ? `Create version v${latest.version + 1}` : `Edit v${latest.version} metadata`}
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-brand-black">Title</label>
              <input type="text" required maxLength={160} value={title} onChange={(e) => setTitle(e.target.value)} disabled={pending} className={inputClass} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-brand-black">Milestone (optional)</label>
              <select value={milestoneId} onChange={(e) => setMilestoneId(e.target.value)} disabled={pending} className={inputClass}>
                <option value="">None</option>
                {milestones.map((m) => (
                  <option key={m.id} value={m.id}>{m.title}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-brand-black">Description (optional)</label>
            <textarea rows={2} maxLength={5000} value={description} onChange={(e) => setDescription(e.target.value)} disabled={pending} className="w-full rounded-lg border border-brand-border bg-white px-3 py-2 text-sm text-brand-black focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/15" />
          </div>
          {error && <p role="alert" className="text-xs font-medium text-state-error">{error}</p>}
          <button type="submit" disabled={pending} className="inline-flex min-h-9 items-center rounded-lg bg-brand-blue px-4 text-xs font-semibold text-white hover:bg-brand-blue-hover disabled:opacity-60">
            {pending ? "Saving…" : mode === "new-version" ? "Publish version" : "Save metadata"}
          </button>
        </form>
      )}
    </li>
  );
}

export function AdminProjectDeliverablesPanel({
  projectId,
  deliverables,
  milestones,
}: {
  projectId: string;
  deliverables: AdminDeliverableItem[];
  milestones: MilestoneOption[];
}) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [milestoneId, setMilestoneId] = useState("");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const grouped = new Map<string, AdminDeliverableItem[]>();
  for (const item of deliverables) {
    const list = grouped.get(item.deliverableKey) ?? [];
    list.push(item);
    grouped.set(item.deliverableKey, list);
  }
  const groups = Array.from(grouped.values()).map((list) =>
    [...list].sort((a, b) => b.version - a.version),
  );

  async function createDeliverable(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    setError("");
    try {
      const response = await fetch(`/admin/projects/${encodeURIComponent(projectId)}/deliverables`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description: description.trim() || null,
          milestoneId: milestoneId || null,
        }),
        credentials: "same-origin",
        cache: "no-store",
      });
      const result: { ok?: boolean; error?: string } = await response.json();
      if (!response.ok || !result.ok) {
        setError(result.error ?? "Unable to create deliverable.");
        return;
      }
      setTitle("");
      setDescription("");
      setMilestoneId("");
      setMessage("Deliverable created.");
      router.refresh();
    } catch {
      setError("Unable to create deliverable.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section id="deliverables" className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-6" aria-labelledby="admin-deliverables-heading">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 id="admin-deliverables-heading" className="text-lg font-semibold text-brand-black">Deliverables</h2>
          <p className="mt-1 text-sm text-brand-grey">Track deliverable metadata, version history and client approval status.</p>
        </div>
        <span className="text-sm tabular-nums text-brand-grey">{groups.length} {groups.length === 1 ? "deliverable" : "deliverables"}</span>
      </div>

      <div className="mt-3 rounded-xl border border-brand-border bg-brand-off-white/60 px-4 py-2.5 text-xs text-brand-grey">
        Private file storage (Cloudflare R2) is pending configuration. Deliverables currently track metadata and version history only.
      </div>

      {groups.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-brand-border bg-brand-off-white/60 px-5 py-8 text-center">
          <p className="font-medium text-brand-black">No deliverables yet</p>
          <p className="mt-1 text-sm text-brand-grey">Create a deliverable below for client review.</p>
        </div>
      ) : (
        <ul className="mt-4 space-y-3">
          {groups.map((versions) => (
            <DeliverableGroupCard
              key={versions[0].deliverableKey}
              projectId={projectId}
              versions={versions}
              milestones={milestones}
            />
          ))}
        </ul>
      )}

      <form onSubmit={createDeliverable} className="mt-6 space-y-3 border-t border-brand-border pt-5" aria-label="Create deliverable">
        <h3 className="text-sm font-semibold text-brand-black">Create deliverable</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="new-dlv-title" className="mb-1 block text-xs font-medium text-brand-black">Title</label>
            <input id="new-dlv-title" type="text" required maxLength={160} value={title} onChange={(e) => setTitle(e.target.value)} disabled={pending} className={inputClass} />
          </div>
          <div>
            <label htmlFor="new-dlv-ms" className="mb-1 block text-xs font-medium text-brand-black">Milestone (optional)</label>
            <select id="new-dlv-ms" value={milestoneId} onChange={(e) => setMilestoneId(e.target.value)} disabled={pending} className={inputClass}>
              <option value="">None</option>
              {milestones.map((m) => (
                <option key={m.id} value={m.id}>{m.title}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="new-dlv-desc" className="mb-1 block text-xs font-medium text-brand-black">Description (optional)</label>
          <textarea id="new-dlv-desc" rows={2} maxLength={5000} value={description} onChange={(e) => setDescription(e.target.value)} disabled={pending} className="w-full rounded-lg border border-brand-border bg-white px-3 py-2 text-sm text-brand-black focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/15" />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={pending} className="inline-flex min-h-10 items-center rounded-lg bg-brand-blue px-4 text-sm font-semibold text-white hover:bg-brand-blue-hover disabled:opacity-60">
            {pending ? "Creating…" : "Create deliverable"}
          </button>
          {message && <p role="status" className="text-sm font-medium text-state-success">{message}</p>}
          {error && <p role="alert" className="text-sm font-medium text-state-error">{error}</p>}
        </div>
      </form>
    </section>
  );
}
