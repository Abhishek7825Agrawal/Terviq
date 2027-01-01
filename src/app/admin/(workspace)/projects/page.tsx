import Link from "next/link";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminProjectTable } from "@/components/admin/AdminProjectTable";
import { getAdminClientFilterOptions } from "@/lib/admin/clients";
import { PROJECT_STATUSES, PROJECT_STATUS_LABELS, type ProjectStatus } from "@/lib/admin/project-status";
import { getAdminProjectsPage } from "@/lib/admin/projects";

export const metadata = { title: "Projects | Terviq Technologies Admin" };

type SearchParams = Promise<{
  q?: string | string[];
  status?: string | string[];
  clientId?: string | string[];
  page?: string | string[];
}>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function pageHref(page: number, search: string, status: ProjectStatus | null, clientId: string | null) {
  const params = new URLSearchParams();
  if (search) params.set("q", search);
  if (status) params.set("status", status);
  if (clientId) params.set("clientId", clientId);
  params.set("page", String(page));
  return `/admin/projects?${params.toString()}`;
}

export default async function AdminProjectsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const search = (first(params.q) ?? "").trim().slice(0, 80);
  const requestedStatus = first(params.status);
  const status = PROJECT_STATUSES.find((value) => value === requestedStatus) ?? null;
  const clientId = (first(params.clientId) ?? "").trim().slice(0, 80) || null;
  const rawPage = first(params.page) ?? "1";
  const requestedPage = /^\d{1,7}$/.test(rawPage) ? Math.max(1, Number(rawPage)) : 1;

  const [result, clientOptions] = await Promise.all([
    getAdminProjectsPage({ search, status, clientId }, requestedPage),
    getAdminClientFilterOptions(),
  ]);

  const hasFilters = Boolean(search || status || clientId);

  return (
    <>
      <AdminPageHeader
        eyebrow="Delivery management"
        title="Projects"
        description="Track client engagements, timelines, budgets and delivery progress."
      />
      <section className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-5" aria-label="Filter projects">
        <form
          method="get"
          action="/admin/projects"
          className="grid gap-3 md:grid-cols-[minmax(0,1fr)_180px_200px_auto_auto] md:items-end"
        >
          <div>
            <label htmlFor="project-search" className="mb-2 block text-sm font-medium text-brand-black">
              Search projects
            </label>
            <div className="relative">
              <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-brand-grey" />
              <input
                id="project-search"
                name="q"
                type="search"
                defaultValue={search}
                maxLength={80}
                placeholder="Project number, title or client"
                className="min-h-11 w-full rounded-lg border border-brand-border bg-white py-2.5 pl-10 pr-3 text-sm text-brand-black placeholder:text-brand-grey focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/15"
              />
            </div>
          </div>
          <div>
            <label htmlFor="project-status-filter" className="mb-2 block text-sm font-medium text-brand-black">
              Status
            </label>
            <select
              id="project-status-filter"
              name="status"
              defaultValue={status ?? ""}
              className="min-h-11 w-full rounded-lg border border-brand-border bg-white px-3 text-sm text-brand-black focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/15"
            >
              <option value="">All statuses</option>
              {PROJECT_STATUSES.map((value) => (
                <option key={value} value={value}>
                  {PROJECT_STATUS_LABELS[value]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="project-client-filter" className="mb-2 block text-sm font-medium text-brand-black">
              Client
            </label>
            <select
              id="project-client-filter"
              name="clientId"
              defaultValue={clientId ?? ""}
              className="min-h-11 w-full rounded-lg border border-brand-border bg-white px-3 text-sm text-brand-black focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/15"
            >
              <option value="">All clients</option>
              {clientOptions.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.name} ({client.clientNumber})
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand-blue px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-blue-hover focus-visible:outline-brand-blue"
          >
            <Search aria-hidden="true" className="size-4" /> Filter
          </button>
          {hasFilters && (
            <Link
              href="/admin/projects"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-brand-border px-4 text-sm font-semibold text-brand-black hover:border-brand-blue hover:text-brand-blue"
            >
              <X aria-hidden="true" className="size-4" /> Clear
            </Link>
          )}
        </form>
      </section>

      <section className="mt-5 overflow-hidden rounded-2xl border border-brand-border bg-white shadow-sm" aria-labelledby="project-results-heading">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-border px-4 py-4 sm:px-6">
          <div>
            <h2 id="project-results-heading" className="text-base font-semibold text-brand-black">Project results</h2>
            <p className="mt-1 text-sm text-brand-grey">
              {result.total.toLocaleString("en-IN")} {result.total === 1 ? "project" : "projects"}
            </p>
          </div>
          <p className="text-sm tabular-nums text-brand-grey">Page {result.page} of {result.totalPages}</p>
        </div>
        <div className="p-3 sm:p-4">
          {result.projects.length === 0 && hasFilters ? (
            <div className="rounded-xl border border-dashed border-brand-border bg-brand-off-white/60 px-5 py-10 text-center">
              <p className="font-medium text-brand-black">No matching projects</p>
              <p className="mt-1 text-sm text-brand-grey">Try adjusting your search or filters.</p>
            </div>
          ) : (
            <AdminProjectTable projects={result.projects} />
          )}
        </div>
        {result.totalPages > 1 && (
          <nav aria-label="Project pagination" className="flex items-center justify-between border-t border-brand-border px-4 py-3 sm:px-6">
            {result.page > 1 ? (
              <Link
                href={pageHref(result.page - 1, search, status, clientId)}
                className="inline-flex min-h-10 items-center gap-1 rounded-lg px-3 text-sm font-semibold text-brand-black hover:bg-brand-off-white"
              >
                <ChevronLeft aria-hidden="true" className="size-4" /> Previous
              </Link>
            ) : (
              <span className="inline-flex min-h-10 items-center gap-1 px-3 text-sm text-brand-grey">
                <ChevronLeft aria-hidden="true" className="size-4" /> Previous
              </span>
            )}
            {result.page < result.totalPages ? (
              <Link
                href={pageHref(result.page + 1, search, status, clientId)}
                className="inline-flex min-h-10 items-center gap-1 rounded-lg px-3 text-sm font-semibold text-brand-black hover:bg-brand-off-white"
              >
                Next <ChevronRight aria-hidden="true" className="size-4" />
              </Link>
            ) : (
              <span className="inline-flex min-h-10 items-center gap-1 px-3 text-sm text-brand-grey">
                Next <ChevronRight aria-hidden="true" className="size-4" />
              </span>
            )}
          </nav>
        )}
      </section>
    </>
  );
}
