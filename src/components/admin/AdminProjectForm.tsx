"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { PROJECT_STATUSES, PROJECT_STATUS_LABELS, type ProjectStatus } from "@/lib/admin/project-status";

const SUPPORTED_CURRENCIES = ["INR", "USD", "EUR", "GBP", "AED", "SGD", "AUD", "CAD", "JPY", "CHF"] as const;

const inputClass =
  "min-h-11 w-full rounded-lg border border-brand-border bg-white px-3.5 text-sm text-brand-black placeholder:text-brand-grey focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/15";

type ProjectFormInitial = {
  id: string;
  title: string;
  description: string;
  budgetAmount: string | null;
  currencyCode: string | null;
  startDate: string | null;
  targetDate: string | null;
  status: ProjectStatus;
  progress: number;
};

export function AdminProjectForm({
  mode,
  clientId,
  initialProject,
}: {
  mode: "create" | "edit";
  clientId?: string;
  initialProject?: ProjectFormInitial;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(initialProject?.title ?? "");
  const [description, setDescription] = useState(initialProject?.description ?? "");
  const [budgetAmount, setBudgetAmount] = useState(initialProject?.budgetAmount ?? "");
  const [currencyCode, setCurrencyCode] = useState(initialProject?.currencyCode ?? "");
  const [startDate, setStartDate] = useState(initialProject?.startDate ?? "");
  const [targetDate, setTargetDate] = useState(initialProject?.targetDate ?? "");
  const [status, setStatus] = useState<ProjectStatus>(initialProject?.status ?? "PLANNED");
  const [progress, setProgress] = useState(String(initialProject?.progress ?? 0));
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [createdProjectId, setCreatedProjectId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    setError("");
    setFieldErrors({});
    setCreatedProjectId(null);

    const parsedProgress = Number(progress);
    const payload = {
      title,
      description,
      budgetAmount: budgetAmount.trim() || null,
      currencyCode: currencyCode.trim() || null,
      startDate: startDate || null,
      targetDate: targetDate || null,
      status,
      progress: Number.isFinite(parsedProgress) ? parsedProgress : -1,
    };

    const endpoint =
      mode === "create"
        ? `/admin/clients/${encodeURIComponent(clientId ?? "")}/projects`
        : `/admin/projects/${encodeURIComponent(initialProject?.id ?? "")}/update`;

    try {
      const response = await fetch(endpoint, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        credentials: "same-origin",
        cache: "no-store",
      });
      const result: {
        ok?: boolean;
        error?: string;
        fieldErrors?: Record<string, string>;
        project?: { id: string; projectNumber: string };
      } = await response.json();

      if (!response.ok || !result.ok) {
        setError(result.error ?? "Unable to save project.");
        setFieldErrors(result.fieldErrors ?? {});
        return;
      }

      if (mode === "create" && result.project) {
        setTitle("");
        setDescription("");
        setBudgetAmount("");
        setCurrencyCode("");
        setStartDate("");
        setTargetDate("");
        setStatus("PLANNED");
        setProgress("0");
        setCreatedProjectId(result.project.id);
        setMessage(`Project ${result.project.projectNumber} created.`);
      } else {
        setMessage("Project updated.");
      }
      router.refresh();
    } catch {
      setError("Unable to save project. Please try again.");
    } finally {
      setPending(false);
    }
  }

  const idPrefix = mode === "create" ? "new-project" : "edit-project";

  return (
    <form onSubmit={submit} className="space-y-4" aria-label={mode === "create" ? "Create project" : "Edit project"}>
      <div>
        <label htmlFor={`${idPrefix}-title`} className="mb-1.5 block text-sm font-medium text-brand-black">
          Project title
        </label>
        <input
          id={`${idPrefix}-title`}
          type="text"
          required
          maxLength={160}
          placeholder="e.g. Enterprise Security Audit Portal"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          disabled={pending}
          className={inputClass}
        />
        {fieldErrors.title && <p className="mt-1 text-xs text-state-error">{fieldErrors.title}</p>}
      </div>

      <div>
        <label htmlFor={`${idPrefix}-description`} className="mb-1.5 block text-sm font-medium text-brand-black">
          Description
        </label>
        <textarea
          id={`${idPrefix}-description`}
          required
          rows={3}
          maxLength={5000}
          placeholder="Scope, deliverables, and key technical objectives"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          disabled={pending}
          className="w-full rounded-lg border border-brand-border bg-white px-3.5 py-2.5 text-sm text-brand-black placeholder:text-brand-grey focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/15"
        />
        {fieldErrors.description && <p className="mt-1 text-xs text-state-error">{fieldErrors.description}</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${idPrefix}-budget`} className="mb-1.5 block text-sm font-medium text-brand-black">
            Budget amount (optional)
          </label>
          <input
            id={`${idPrefix}-budget`}
            type="text"
            inputMode="decimal"
            placeholder="50000.00"
            value={budgetAmount}
            onChange={(event) => setBudgetAmount(event.target.value)}
            disabled={pending}
            className={inputClass}
          />
          {fieldErrors.budgetAmount && <p className="mt-1 text-xs text-state-error">{fieldErrors.budgetAmount}</p>}
        </div>
        <div>
          <label htmlFor={`${idPrefix}-currency`} className="mb-1.5 block text-sm font-medium text-brand-black">
            Currency (optional)
          </label>
          <select
            id={`${idPrefix}-currency`}
            value={currencyCode}
            onChange={(event) => setCurrencyCode(event.target.value)}
            disabled={pending}
            className={inputClass}
          >
            <option value="">None</option>
            {SUPPORTED_CURRENCIES.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
          {fieldErrors.currencyCode && <p className="mt-1 text-xs text-state-error">{fieldErrors.currencyCode}</p>}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${idPrefix}-start`} className="mb-1.5 block text-sm font-medium text-brand-black">
            Start date (optional)
          </label>
          <input
            id={`${idPrefix}-start`}
            type="date"
            value={startDate}
            onChange={(event) => setStartDate(event.target.value)}
            disabled={pending}
            className={inputClass}
          />
          {fieldErrors.startDate && <p className="mt-1 text-xs text-state-error">{fieldErrors.startDate}</p>}
        </div>
        <div>
          <label htmlFor={`${idPrefix}-target`} className="mb-1.5 block text-sm font-medium text-brand-black">
            Target date (optional)
          </label>
          <input
            id={`${idPrefix}-target`}
            type="date"
            value={targetDate}
            onChange={(event) => setTargetDate(event.target.value)}
            disabled={pending}
            className={inputClass}
          />
          {fieldErrors.targetDate && <p className="mt-1 text-xs text-state-error">{fieldErrors.targetDate}</p>}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${idPrefix}-status`} className="mb-1.5 block text-sm font-medium text-brand-black">
            Status
          </label>
          <select
            id={`${idPrefix}-status`}
            value={status}
            onChange={(event) => setStatus(event.target.value as ProjectStatus)}
            disabled={pending}
            className={inputClass}
          >
            {PROJECT_STATUSES.map((value) => (
              <option key={value} value={value}>
                {PROJECT_STATUS_LABELS[value]}
              </option>
            ))}
          </select>
          {fieldErrors.status && <p className="mt-1 text-xs text-state-error">{fieldErrors.status}</p>}
        </div>
        <div>
          <label htmlFor={`${idPrefix}-progress`} className="mb-1.5 block text-sm font-medium text-brand-black">
            Progress (0–100%)
          </label>
          <input
            id={`${idPrefix}-progress`}
            type="number"
            min={0}
            max={100}
            step={1}
            required
            value={progress}
            onChange={(event) => setProgress(event.target.value)}
            disabled={pending}
            className={inputClass}
          />
          {fieldErrors.progress && <p className="mt-1 text-xs text-state-error">{fieldErrors.progress}</p>}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-11 items-center justify-center rounded-lg bg-brand-blue px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-blue-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Saving…" : mode === "create" ? "Create project" : "Save project"}
        </button>
        {message && (
          <p role="status" className="text-sm font-medium text-state-success">
            {message}{" "}
            {createdProjectId && (
              <Link
                href={`/admin/projects/${encodeURIComponent(createdProjectId)}`}
                className="underline hover:text-brand-blue"
              >
                Open project
              </Link>
            )}
          </p>
        )}
        {error && <p role="alert" className="text-sm font-medium text-state-error">{error}</p>}
      </div>
    </form>
  );
}
