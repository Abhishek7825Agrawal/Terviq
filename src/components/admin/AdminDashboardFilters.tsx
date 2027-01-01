import Link from "next/link";
import { Calendar, X } from "lucide-react";
import type { DashboardDateFilter, DashboardDatePreset } from "@/lib/admin/analytics";

const PRESETS: Array<{ value: Exclude<DashboardDatePreset, "custom">; label: string }> = [
  { value: "all", label: "All time" },
  { value: "this_month", label: "This month" },
  { value: "last_month", label: "Last month" },
  { value: "last_3_months", label: "Last 3 months" },
];

export function AdminDashboardFilters({ filter }: { filter: DashboardDateFilter }) {
  return (
    <section className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-5" aria-label="Dashboard date filter">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Date range presets">
          {PRESETS.map(({ value, label }) => {
            const active = filter.preset === value;
            return (
              <Link
                key={value}
                href={value === "all" ? "/admin" : `/admin?range=${value}`}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-10 items-center rounded-lg border px-3.5 text-sm font-semibold transition-colors ${
                  active
                    ? "border-brand-blue bg-brand-blue text-white"
                    : "border-brand-border bg-white text-brand-black hover:border-brand-blue hover:text-brand-blue"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </div>

        <form method="get" action="/admin" className="grid gap-3 sm:grid-cols-[auto_auto_auto_auto] sm:items-end">
          <input type="hidden" name="range" value="custom" />
          <div>
            <label htmlFor="dashboard-from" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-brand-grey">
              From
            </label>
            <input
              id="dashboard-from"
              name="from"
              type="date"
              defaultValue={filter.from}
              className="min-h-10 w-full rounded-lg border border-brand-border bg-white px-3 text-sm text-brand-black focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/15"
            />
          </div>
          <div>
            <label htmlFor="dashboard-to" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-brand-grey">
              To
            </label>
            <input
              id="dashboard-to"
              name="to"
              type="date"
              defaultValue={filter.to}
              className="min-h-10 w-full rounded-lg border border-brand-border bg-white px-3 text-sm text-brand-black focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/15"
            />
          </div>
          <button
            type="submit"
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-brand-blue px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-blue-hover"
          >
            <Calendar aria-hidden="true" className="size-4" /> Apply
          </button>
          {filter.preset !== "all" && (
            <Link
              href="/admin"
              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-brand-border px-3 text-sm font-semibold text-brand-black hover:border-brand-blue hover:text-brand-blue"
            >
              <X aria-hidden="true" className="size-4" /> Reset
            </Link>
          )}
        </form>
      </div>
      {filter.error && (
        <p role="alert" className="mt-3 text-sm font-medium text-state-error">
          {filter.error}
        </p>
      )}
    </section>
  );
}
