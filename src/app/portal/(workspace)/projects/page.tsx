import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight, Filter, X } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminProjectStatusBadge } from "@/components/admin/AdminProjectStatusBadge";
import { PROJECT_STATUSES, PROJECT_STATUS_LABELS, type ProjectStatus } from "@/lib/admin/project-status";
import { getPortalProjectsPage } from "@/lib/portal/data";

export const metadata = { title: "Projects | Terviq Technologies Client Portal" };

type SearchParams = Promise<{ status?: string | string[]; page?: string | string[] }>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function formatDate(value: Date | null) {
  if (!value) return "Not set";
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(value);
}

function pageHref(page: number, status: ProjectStatus | null) {
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  params.set("page", String(page));
  return `/portal/projects?${params.toString()}`;
}

export default async function PortalProjectsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const requestedStatus = first(params.status);
  const status = PROJECT_STATUSES.find((value) => value === requestedStatus) ?? null;
  const rawPage = first(params.page) ?? "1";
  const requestedPage = /^\d{1,7}$/.test(rawPage) ? Math.max(1, Number(rawPage)) : 1;

  const result = await getPortalProjectsPage({ status }, requestedPage);

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Client portal"
        title="Your Projects"
        description="Review project scope, schedules, delivery status and progress."
      />

      <section className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-5" aria-label="Filter projects">
        <form method="get" action="/portal/projects" className="grid gap-3 sm:grid-cols-[minmax(0,280px)_auto_auto] sm:items-end">
          <div>
            <label htmlFor="portal-project-status" className="mb-2 block text-sm font-medium text-brand-black">
              Status
            </label>
            <select
              id="portal-project-status"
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
          <button
            type="submit"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand-blue px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-blue-hover"
          >
            <Filter aria-hidden="true" className="size-4" /> Filter
          </button>
          {status && (
            <Link
              href="/portal/projects"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-brand-border px-4 text-sm font-semibold text-brand-black hover:border-brand-blue hover:text-brand-blue"
            >
              <X aria-hidden="true" className="size-4" /> Clear
            </Link>
          )}
        </form>
      </section>

      <section className="overflow-hidden rounded-2xl border border-brand-border bg-white shadow-sm" aria-labelledby="portal-projects-heading">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-border px-4 py-4 sm:px-6">
          <div>
            <h2 id="portal-projects-heading" className="text-base font-semibold text-brand-black">Assigned projects</h2>
            <p className="mt-1 text-sm text-brand-grey">
              {result.total.toLocaleString("en-IN")} {result.total === 1 ? "project" : "projects"}
            </p>
          </div>
          <p className="text-sm tabular-nums text-brand-grey">Page {result.page} of {result.totalPages}</p>
        </div>

        <div className="p-3 sm:p-4">
          {result.projects.length === 0 ? (
            <div className="rounded-xl border border-dashed border-brand-border bg-brand-off-white/60 px-5 py-10 text-center">
              <p className="font-medium text-brand-black">No projects found</p>
              <p className="mt-1 text-sm text-brand-grey">
                {status ? "Try clearing the status filter." : "Projects assigned to your account will appear here."}
              </p>
            </div>
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[740px] border-collapse text-left">
                  <caption className="sr-only">Your projects</caption>
                  <thead>
                    <tr className="border-b border-brand-border text-xs font-semibold uppercase tracking-wide text-brand-grey">
                      <th scope="col" className="px-4 py-3">Project</th>
                      <th scope="col" className="px-4 py-3">Title & summary</th>
                      <th scope="col" className="px-4 py-3">Status</th>
                      <th scope="col" className="px-4 py-3">Progress</th>
                      <th scope="col" className="px-4 py-3">Timeline</th>
                      <th scope="col" className="px-4 py-3"><span className="sr-only">View</span></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-border">
                    {result.projects.map((project) => (
                      <tr key={project.id} className="text-sm text-brand-black hover:bg-brand-off-white/60">
                        <td className="whitespace-nowrap px-4 py-4 font-semibold tabular-nums">{project.projectNumber}</td>
                        <td className="max-w-xs px-4 py-4">
                          <p className="font-medium">{project.title}</p>
                          <p className="mt-0.5 truncate text-xs text-brand-grey">{project.description}</p>
                        </td>
                        <td className="whitespace-nowrap px-4 py-4">
                          <AdminProjectStatusBadge status={project.status} />
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 tabular-nums">
                          <div className="flex items-center gap-2">
                            <div className="h-2 w-20 overflow-hidden rounded-full bg-brand-off-white">
                              <div className="h-full rounded-full bg-brand-blue" style={{ width: `${project.progress}%` }} />
                            </div>
                            <span className="text-xs font-semibold text-brand-grey">{project.progress}%</span>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-xs text-brand-grey">
                          {formatDate(project.startDate)} → {formatDate(project.targetDate)}
                        </td>
                        <td className="px-4 py-4">
                          <Link
                            href={`/portal/projects/${encodeURIComponent(project.id)}`}
                            aria-label={`View project ${project.projectNumber}`}
                            className="inline-flex rounded-md p-1.5 text-brand-blue hover:bg-brand-blue/5"
                          >
                            <ArrowUpRight aria-hidden="true" className="size-4" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <ul className="space-y-3 md:hidden" aria-label="Your projects">
                {result.projects.map((project) => (
                  <li key={project.id}>
                    <Link
                      href={`/portal/projects/${encodeURIComponent(project.id)}`}
                      className="block rounded-xl border border-brand-border bg-white p-4 shadow-sm hover:border-brand-blue/40"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-brand-black">{project.title}</p>
                          <p className="mt-1 text-xs text-brand-grey">{project.projectNumber}</p>
                        </div>
                        <AdminProjectStatusBadge status={project.status} />
                      </div>
                      <p className="mt-2 line-clamp-2 text-xs text-brand-grey">{project.description}</p>
                      <div className="mt-3 flex items-center justify-between text-xs text-brand-grey">
                        <span>Progress: {project.progress}%</span>
                        <span>Target: {formatDate(project.targetDate)}</span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        {result.totalPages > 1 && (
          <nav aria-label="Project pagination" className="flex items-center justify-between border-t border-brand-border px-4 py-3 sm:px-6">
            {result.page > 1 ? (
              <Link
                href={pageHref(result.page - 1, status)}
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
                href={pageHref(result.page + 1, status)}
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
    </div>
  );
}
