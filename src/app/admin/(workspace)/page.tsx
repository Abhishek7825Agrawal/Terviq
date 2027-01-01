import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Building2,
  CalendarClock,
  CheckCircle2,
  FolderKanban,
  Layers,
  Percent,
  Wallet,
} from "lucide-react";
import { AdminDashboardFilters } from "@/components/admin/AdminDashboardFilters";
import { AdminEnquiryTable } from "@/components/admin/AdminEnquiryTable";
import { AdminMonthlyTrendChart } from "@/components/admin/AdminMonthlyTrendChart";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminProjectStatusBadge } from "@/components/admin/AdminProjectStatusBadge";
import { AdminStatCard } from "@/components/admin/AdminStatCard";
import { AdminStatusBadge } from "@/components/admin/AdminStatusBadge";
import { getAdminAnalyticsDashboardData, resolveDashboardDateFilter } from "@/lib/admin/analytics";
import { ENQUIRY_STATUSES } from "@/lib/admin/enquiry-status";
import { PROJECT_STATUSES } from "@/lib/admin/project-status";

export const metadata = { title: "Admin Dashboard | Terviq Technologies" };

type SearchParams = Promise<{
  range?: string | string[];
  from?: string | string[];
  to?: string | string[];
}>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function formatDate(value: Date | null) {
  if (!value) return "Not set";
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(value);
}

export default async function AdminDashboardPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const filter = resolveDashboardDateFilter(
    first(params.range),
    first(params.from),
    first(params.to),
  );
  const data = await getAdminAnalyticsDashboardData(filter);

  return (
    <div className="space-y-6 sm:space-y-8">
      <AdminPageHeader
        eyebrow="Business analytics"
        title="Dashboard"
        description="Live operational overview across enquiries, client conversions, project delivery and project budgets."
      />

      <AdminDashboardFilters filter={filter} />

      <section aria-label="Business overview" className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-5">
        <AdminStatCard label="Total enquiries" value={data.overview.totalEnquiries} icon={Activity} tone="blue" />
        <AdminStatCard label="Total clients" value={data.overview.totalClients} icon={Building2} tone="neutral" />
        <AdminStatCard label="Total projects" value={data.overview.totalProjects} icon={FolderKanban} tone="neutral" />
        <AdminStatCard label="Active projects" value={data.overview.activeProjects} icon={Layers} tone="blue" />
        <AdminStatCard label="Completed projects" value={data.overview.completedProjects} icon={CheckCircle2} tone="success" />
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]" aria-labelledby="enquiry-analytics-heading">
        <article className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="enquiry-analytics-heading" className="text-lg font-semibold text-brand-black">
                Monthly enquiry trends
              </h2>
              <p className="mt-1 text-sm text-brand-grey">Inbound enquiries grouped by month (UTC).</p>
            </div>
            <div className="rounded-xl border border-brand-blue/20 bg-brand-blue/5 px-3.5 py-2 text-right">
              <p className="flex items-center justify-end gap-1.5 text-xs font-semibold uppercase tracking-wide text-brand-blue">
                <Percent aria-hidden="true" className="size-3.5" /> Conversion rate
              </p>
              <p className="mt-1 text-xl font-bold tabular-nums text-brand-black">
                {data.enquiries.conversionRate}%
              </p>
              <p className="text-xs text-brand-grey">
                {data.enquiries.convertedCount} of {data.overview.totalEnquiries} converted
              </p>
            </div>
          </div>
          <div className="mt-5">
            <AdminMonthlyTrendChart data={data.enquiries.monthlyTrends} />
          </div>
        </article>

        <article className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-6" aria-labelledby="enquiries-by-status-heading">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 id="enquiries-by-status-heading" className="text-lg font-semibold text-brand-black">
                Enquiries by status
              </h2>
              <p className="mt-1 text-sm text-brand-grey">Pipeline distribution in the selected period.</p>
            </div>
            <Link href="/admin/enquiries" className="text-sm font-semibold text-brand-blue hover:text-brand-blue-hover">
              View all
            </Link>
          </div>
          <ul className="mt-4 divide-y divide-brand-border">
            {ENQUIRY_STATUSES.map((status) => (
              <li key={status} className="flex items-center justify-between py-3">
                <AdminStatusBadge status={status} />
                <span className="text-sm font-semibold tabular-nums text-brand-black">
                  {data.enquiries.statusCounts[status].toLocaleString("en-IN")}
                </span>
              </li>
            ))}
          </ul>
        </article>
      </section>

      <section className="grid gap-5 lg:grid-cols-2" aria-labelledby="project-analytics-heading">
        <article className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 id="project-analytics-heading" className="text-lg font-semibold text-brand-black">
                Projects by status & progress
              </h2>
              <p className="mt-1 text-sm text-brand-grey">
                Average progress: <strong className="text-brand-black">{data.projects.averageProgress}%</strong>
              </p>
            </div>
            <Link href="/admin/projects" className="text-sm font-semibold text-brand-blue hover:text-brand-blue-hover">
              View all
            </Link>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <ul className="divide-y divide-brand-border rounded-xl border border-brand-border px-4">
              {PROJECT_STATUSES.map((status) => (
                <li key={status} className="flex items-center justify-between py-2.5">
                  <AdminProjectStatusBadge status={status} />
                  <span className="text-sm font-semibold tabular-nums text-brand-black">
                    {data.projects.statusCounts[status].toLocaleString("en-IN")}
                  </span>
                </li>
              ))}
            </ul>

            <div className="space-y-3 rounded-xl border border-brand-border bg-brand-off-white/40 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-brand-grey">Progress distribution</p>
              {data.projects.progressBuckets.map((bucket) => {
                const pct = data.overview.totalProjects > 0
                  ? Math.round((bucket.count / data.overview.totalProjects) * 100)
                  : 0;
                return (
                  <div key={bucket.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-brand-black">{bucket.label}</span>
                      <span className="tabular-nums text-brand-grey">{bucket.count}</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-white">
                      <div className="h-full rounded-full bg-brand-blue" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </article>

        <article className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-6" aria-labelledby="financial-overview-heading">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="financial-overview-heading" className="text-lg font-semibold text-brand-black">
                Project budgets by currency
              </h2>
              <p className="mt-1 text-sm text-brand-grey">
                Planned project budgets only (not received revenue). Currencies are never combined.
              </p>
            </div>
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-brand-blue/10 text-brand-blue">
              <Wallet aria-hidden="true" className="size-5" />
            </span>
          </div>

          {data.financial.budgetsByCurrency.length === 0 ? (
            <div className="mt-5 rounded-xl border border-dashed border-brand-border bg-brand-off-white/60 px-5 py-8 text-center">
              <p className="font-medium text-brand-black">No project budgets recorded</p>
              <p className="mt-1 text-sm text-brand-grey">Budgets appear here once projects include an amount and currency.</p>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-brand-border rounded-xl border border-brand-border px-4">
              {data.financial.budgetsByCurrency.map((row) => (
                <li key={row.currencyCode} className="flex items-center justify-between gap-3 py-3.5">
                  <div>
                    <p className="text-sm font-semibold text-brand-black">{row.currencyCode}</p>
                    <p className="text-xs text-brand-grey">
                      {row.projectCount} {row.projectCount === 1 ? "project" : "projects"}
                    </p>
                  </div>
                  <p className="text-base font-bold tabular-nums text-brand-black">
                    {row.currencyCode} {Number(row.totalBudget).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </article>
      </section>

      <section className="grid gap-5 lg:grid-cols-2" aria-label="Schedule risks and upcoming milestones">
        <article className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CalendarClock aria-hidden="true" className="size-5 text-brand-blue" />
              <h2 className="text-lg font-semibold text-brand-black">Upcoming target dates</h2>
            </div>
          </div>
          {data.projects.upcomingTargetDates.length === 0 ? (
            <p className="mt-4 text-sm text-brand-grey">No upcoming project target dates.</p>
          ) : (
            <ul className="mt-4 divide-y divide-brand-border">
              {data.projects.upcomingTargetDates.map((project) => (
                <li key={project.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <Link
                      href={`/admin/projects/${encodeURIComponent(project.id)}`}
                      className="block truncate text-sm font-semibold text-brand-black hover:text-brand-blue"
                    >
                      {project.title}
                    </Link>
                    <p className="truncate text-xs text-brand-grey">
                      {project.projectNumber}
                      {project.client ? ` · ${project.client.name}` : ""}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-xs font-semibold text-brand-black">{formatDate(project.targetDate)}</p>
                    <p className="text-xs text-brand-grey">{project.progress}%</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </article>

        <article className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertTriangle aria-hidden="true" className="size-5 text-state-error" />
              <h2 className="text-lg font-semibold text-brand-black">Delayed projects</h2>
            </div>
            <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-state-error">
              {data.projects.delayedCount}
            </span>
          </div>
          {data.projects.delayedProjects.length === 0 ? (
            <p className="mt-4 text-sm text-brand-grey">No active projects are past their target date.</p>
          ) : (
            <ul className="mt-4 divide-y divide-brand-border">
              {data.projects.delayedProjects.map((project) => (
                <li key={project.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <Link
                      href={`/admin/projects/${encodeURIComponent(project.id)}`}
                      className="block truncate text-sm font-semibold text-brand-black hover:text-brand-blue"
                    >
                      {project.title}
                    </Link>
                    <p className="truncate text-xs text-brand-grey">
                      {project.projectNumber}
                      {project.client ? ` · ${project.client.name}` : ""}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-xs font-semibold text-state-error">Due {formatDate(project.targetDate)}</p>
                    <p className="text-xs text-brand-grey">{project.progress}%</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </article>
      </section>

      <section className="grid gap-5 lg:grid-cols-2" aria-label="Recent clients and projects">
        <article className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-brand-black">Recently created clients</h2>
            <Link href="/admin/clients" className="text-sm font-semibold text-brand-blue hover:text-brand-blue-hover">
              View all
            </Link>
          </div>
          {data.recentActivity.clients.length === 0 ? (
            <p className="mt-4 text-sm text-brand-grey">No clients created in this period.</p>
          ) : (
            <ul className="mt-4 divide-y divide-brand-border">
              {data.recentActivity.clients.map((client) => (
                <li key={client.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <Link
                      href={`/admin/clients/${encodeURIComponent(client.id)}`}
                      className="block truncate text-sm font-semibold text-brand-black hover:text-brand-blue"
                    >
                      {client.name}
                    </Link>
                    <p className="truncate text-xs text-brand-grey">
                      {client.clientNumber} · {client.primaryContactName}
                    </p>
                  </div>
                  <Link
                    href={`/admin/clients/${encodeURIComponent(client.id)}`}
                    aria-label={`View client ${client.clientNumber}`}
                    className="shrink-0 rounded-md p-1.5 text-brand-blue hover:bg-brand-blue/5"
                  >
                    <ArrowUpRight aria-hidden="true" className="size-4" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </article>

        <article className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-brand-black">Recently updated projects</h2>
            <Link href="/admin/projects" className="text-sm font-semibold text-brand-blue hover:text-brand-blue-hover">
              View all
            </Link>
          </div>
          {data.recentActivity.projects.length === 0 ? (
            <p className="mt-4 text-sm text-brand-grey">No projects updated in this period.</p>
          ) : (
            <ul className="mt-4 divide-y divide-brand-border">
              {data.recentActivity.projects.map((project) => (
                <li key={project.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <Link
                      href={`/admin/projects/${encodeURIComponent(project.id)}`}
                      className="block truncate text-sm font-semibold text-brand-black hover:text-brand-blue"
                    >
                      {project.title}
                    </Link>
                    <p className="truncate text-xs text-brand-grey">
                      {project.projectNumber}
                      {project.client ? ` · ${project.client.name}` : ""}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <AdminProjectStatusBadge status={project.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </article>
      </section>

      <section className="overflow-hidden rounded-2xl border border-brand-border bg-white shadow-sm" aria-labelledby="recent-enquiries-heading">
        <div className="flex flex-col gap-3 border-b border-brand-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 id="recent-enquiries-heading" className="text-lg font-semibold text-brand-black">Latest enquiries</h2>
            <p className="mt-1 text-sm text-brand-grey">Most recent enquiries in the selected date range.</p>
          </div>
          <Link
            href="/admin/enquiries"
            className="inline-flex min-h-10 items-center justify-center rounded-lg border border-brand-border bg-white px-4 text-sm font-semibold text-brand-black transition-colors hover:border-brand-blue hover:text-brand-blue"
          >
            View all enquiries
          </Link>
        </div>
        <div className="p-3 sm:p-4">
          <AdminEnquiryTable enquiries={data.recentActivity.enquiries} compact />
        </div>
      </section>
    </div>
  );
}
