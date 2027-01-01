"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { MilestoneStatusBadge } from "@/components/admin/AdminDeliveryBadges";
import {
  MILESTONE_STATUSES,
  MILESTONE_STATUS_LABELS,
  type MilestoneStatus,
} from "@/lib/admin/delivery-status";

export type AdminMilestoneItem = {
  id: string;
  title: string;
  description: string | null;
  sortOrder: number;
  startDate: string | null;
  dueDate: string | null;
  status: MilestoneStatus;
  progress: number;
};

const inputClass =
  "min-h-10 w-full rounded-lg border border-brand-border bg-white px-3 text-sm text-brand-black placeholder:text-brand-grey focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/15";

function formatDate(value: string | null) {
  if (!value) return "Not set";
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(new Date(value));
}

function MilestoneEditorRow({
  projectId,
  milestone,
}: {
  projectId: string;
  milestone: AdminMilestoneItem;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(milestone.title);
  const [description, setDescription] = useState(milestone.description ?? "");
  const [sortOrder, setSortOrder] = useState(String(milestone.sortOrder));
  const [startDate, setStartDate] = useState(milestone.startDate ?? "");
  const [dueDate, setDueDate] = useState(milestone.dueDate ?? "");
  const [status, setStatus] = useState<MilestoneStatus>(milestone.status);
  const [progress, setProgress] = useState(String(milestone.progress));
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      const response = await fetch(
        `/admin/projects/${encodeURIComponent(projectId)}/milestones/${encodeURIComponent(milestone.id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            description: description.trim() || null,
            sortOrder: Number(sortOrder),
            startDate: startDate || null,
            dueDate: dueDate || null,
            status,
            progress: Number(progress),
          }),
          credentials: "same-origin",
          cache: "no-store",
        },
      );
      const result: { ok?: boolean; error?: string } = await response.json();
      if (!response.ok || !result.ok) {
        setError(result.error ?? "Unable to update milestone.");
        return;
      }
      setEditing(false);
      router.refresh();
    } catch {
      setError("Unable to update milestone.");
    } finally {
      setPending(false);
    }
  }

  return (
    <li className="rounded-xl border border-brand-border bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold tabular-nums text-brand-grey">#{milestone.sortOrder}</span>
            <p className="text-sm font-semibold text-brand-black">{milestone.title}</p>
            <MilestoneStatusBadge status={milestone.status} />
          </div>
          {milestone.description && (
            <p className="mt-1.5 text-sm text-brand-grey">{milestone.description}</p>
          )}
          <p className="mt-2 text-xs text-brand-grey">
            {formatDate(milestone.startDate)} → {formatDate(milestone.dueDate)} · Progress: {milestone.progress}%
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEditing((prev) => !prev)}
          className="inline-flex min-h-9 items-center rounded-lg border border-brand-border px-3 text-xs font-semibold text-brand-black hover:border-brand-blue hover:text-brand-blue"
        >
          {editing ? "Close" : "Edit"}
        </button>
      </div>

      {editing && (
        <form onSubmit={save} className="mt-4 space-y-3 border-t border-brand-border pt-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-brand-black">Title</label>
              <input type="text" required maxLength={160} value={title} onChange={(e) => setTitle(e.target.value)} disabled={pending} className={inputClass} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-brand-black">Sequence order</label>
              <input type="number" min={0} max={10000} required value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} disabled={pending} className={inputClass} />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-brand-black">Description (optional)</label>
            <textarea rows={2} maxLength={5000} value={description} onChange={(e) => setDescription(e.target.value)} disabled={pending} className="w-full rounded-lg border border-brand-border bg-white px-3 py-2 text-sm text-brand-black focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/15" />
          </div>
          <div className="grid gap-3 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-brand-black">Start date</label>
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} disabled={pending} className={inputClass} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-brand-black">Due date</label>
              <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} disabled={pending} className={inputClass} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-brand-black">Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value as MilestoneStatus)} disabled={pending} className={inputClass}>
                {MILESTONE_STATUSES.map((s) => (
                  <option key={s} value={s}>{MILESTONE_STATUS_LABELS[s]}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-brand-black">Progress (%)</label>
              <input type="number" min={0} max={100} required value={progress} onChange={(e) => setProgress(e.target.value)} disabled={pending} className={inputClass} />
            </div>
          </div>
          {error && <p role="alert" className="text-xs font-medium text-state-error">{error}</p>}
          <button type="submit" disabled={pending} className="inline-flex min-h-9 items-center rounded-lg bg-brand-blue px-4 text-xs font-semibold text-white hover:bg-brand-blue-hover disabled:opacity-60">
            {pending ? "Saving…" : "Save milestone"}
          </button>
        </form>
      )}
    </li>
  );
}

export function AdminProjectMilestonesPanel({
  projectId,
  milestones,
}: {
  projectId: string;
  milestones: AdminMilestoneItem[];
}) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [sortOrder, setSortOrder] = useState(String(milestones.length + 1));
  const [startDate, setStartDate] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [status, setStatus] = useState<MilestoneStatus>("PLANNED");
  const [progress, setProgress] = useState("0");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function createMilestone(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    setError("");
    try {
      const response = await fetch(`/admin/projects/${encodeURIComponent(projectId)}/milestones`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description: description.trim() || null,
          sortOrder: Number(sortOrder),
          startDate: startDate || null,
          dueDate: dueDate || null,
          status,
          progress: Number(progress),
        }),
        credentials: "same-origin",
        cache: "no-store",
      });
      const result: { ok?: boolean; error?: string } = await response.json();
      if (!response.ok || !result.ok) {
        setError(result.error ?? "Unable to create milestone.");
        return;
      }
      setTitle("");
      setDescription("");
      setStartDate("");
      setDueDate("");
      setStatus("PLANNED");
      setProgress("0");
      setMessage("Milestone added.");
      router.refresh();
    } catch {
      setError("Unable to create milestone.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section id="milestones" className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-6" aria-labelledby="admin-milestones-heading">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 id="admin-milestones-heading" className="text-lg font-semibold text-brand-black">Milestones</h2>
          <p className="mt-1 text-sm text-brand-grey">Ordered delivery phases visible read-only in the client portal.</p>
        </div>
        <span className="text-sm tabular-nums text-brand-grey">{milestones.length} total</span>
      </div>

      {milestones.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-brand-border bg-brand-off-white/60 px-5 py-8 text-center">
          <p className="font-medium text-brand-black">No milestones yet</p>
          <p className="mt-1 text-sm text-brand-grey">Add the first milestone below.</p>
        </div>
      ) : (
        <ul className="mt-4 space-y-3">
          {milestones.map((m) => (
            <MilestoneEditorRow key={m.id} projectId={projectId} milestone={m} />
          ))}
        </ul>
      )}

      <form onSubmit={createMilestone} className="mt-6 space-y-3 border-t border-brand-border pt-5" aria-label="Add milestone">
        <h3 className="text-sm font-semibold text-brand-black">Add milestone</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="new-ms-title" className="mb-1 block text-xs font-medium text-brand-black">Title</label>
            <input id="new-ms-title" type="text" required maxLength={160} value={title} onChange={(e) => setTitle(e.target.value)} disabled={pending} className={inputClass} />
          </div>
          <div>
            <label htmlFor="new-ms-order" className="mb-1 block text-xs font-medium text-brand-black">Sequence order</label>
            <input id="new-ms-order" type="number" min={0} max={10000} required value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} disabled={pending} className={inputClass} />
          </div>
        </div>
        <div>
          <label htmlFor="new-ms-desc" className="mb-1 block text-xs font-medium text-brand-black">Description (optional)</label>
          <textarea id="new-ms-desc" rows={2} maxLength={5000} value={description} onChange={(e) => setDescription(e.target.value)} disabled={pending} className="w-full rounded-lg border border-brand-border bg-white px-3 py-2 text-sm text-brand-black focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/15" />
        </div>
        <div className="grid gap-3 sm:grid-cols-4">
          <div>
            <label htmlFor="new-ms-start" className="mb-1 block text-xs font-medium text-brand-black">Start date</label>
            <input id="new-ms-start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} disabled={pending} className={inputClass} />
          </div>
          <div>
            <label htmlFor="new-ms-due" className="mb-1 block text-xs font-medium text-brand-black">Due date</label>
            <input id="new-ms-due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} disabled={pending} className={inputClass} />
          </div>
          <div>
            <label htmlFor="new-ms-status" className="mb-1 block text-xs font-medium text-brand-black">Status</label>
            <select id="new-ms-status" value={status} onChange={(e) => setStatus(e.target.value as MilestoneStatus)} disabled={pending} className={inputClass}>
              {MILESTONE_STATUSES.map((s) => (
                <option key={s} value={s}>{MILESTONE_STATUS_LABELS[s]}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="new-ms-progress" className="mb-1 block text-xs font-medium text-brand-black">Progress (%)</label>
            <input id="new-ms-progress" type="number" min={0} max={100} required value={progress} onChange={(e) => setProgress(e.target.value)} disabled={pending} className={inputClass} />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={pending} className="inline-flex min-h-10 items-center rounded-lg bg-brand-blue px-4 text-sm font-semibold text-white hover:bg-brand-blue-hover disabled:opacity-60">
            {pending ? "Adding…" : "Add milestone"}
          </button>
          {message && <p role="status" className="text-sm font-medium text-state-success">{message}</p>}
          {error && <p role="alert" className="text-sm font-medium text-state-error">{error}</p>}
        </div>
      </form>
    </section>
  );
}
