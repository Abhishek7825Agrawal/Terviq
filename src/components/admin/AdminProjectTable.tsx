import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { AdminProjectStatusBadge } from "@/components/admin/AdminProjectStatusBadge";
import type { ProjectStatus } from "@/lib/admin/project-status";

export type AdminProjectSummary = {
  id: string;
  projectNumber: string;
  title: string;
  status: ProjectStatus;
  progress: number;
  updatedAt: Date;
  client?: {
    id: string;
    clientNumber: string;
    name: string;
  } | null;
};

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(date);
}

export function AdminProjectTable({
  projects,
  showClient = true,
}: {
  projects: AdminProjectSummary[];
  showClient?: boolean;
}) {
  if (projects.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-brand-border bg-brand-off-white/60 px-5 py-10 text-center">
        <p className="font-medium text-brand-black">No projects to show</p>
        <p className="mt-1 text-sm text-brand-grey">Create a project from a client profile to begin tracking delivery.</p>
      </div>
    );
  }

  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[760px] border-collapse text-left">
          <caption className="sr-only">Projects</caption>
          <thead>
            <tr className="border-b border-brand-border text-xs font-semibold uppercase tracking-wide text-brand-grey">
              <th scope="col" className="px-4 py-3">Project</th>
              <th scope="col" className="px-4 py-3">Title</th>
              {showClient && <th scope="col" className="px-4 py-3">Client</th>}
              <th scope="col" className="px-4 py-3">Status</th>
              <th scope="col" className="px-4 py-3">Progress</th>
              <th scope="col" className="px-4 py-3">Updated</th>
              <th scope="col" className="px-4 py-3"><span className="sr-only">View</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-border">
            {projects.map((project) => (
              <tr key={project.id} className="text-sm text-brand-black hover:bg-brand-off-white/60">
                <td className="whitespace-nowrap px-4 py-4 font-semibold tabular-nums">{project.projectNumber}</td>
                <td className="px-4 py-4 font-medium">{project.title}</td>
                {showClient && (
                  <td className="px-4 py-4 text-brand-grey">
                    {project.client ? (
                      <Link
                        href={`/admin/clients/${encodeURIComponent(project.client.id)}`}
                        className="font-medium text-brand-black hover:text-brand-blue"
                      >
                        {project.client.name}
                      </Link>
                    ) : "—"}
                  </td>
                )}
                <td className="whitespace-nowrap px-4 py-4">
                  <AdminProjectStatusBadge status={project.status} />
                </td>
                <td className="whitespace-nowrap px-4 py-4 tabular-nums">
                  <div className="flex items-center gap-2.5">
                    <div className="h-2 w-20 overflow-hidden rounded-full bg-brand-off-white">
                      <div className="h-full rounded-full bg-brand-blue" style={{ width: `${project.progress}%` }} />
                    </div>
                    <span className="text-xs font-semibold text-brand-grey">{project.progress}%</span>
                  </div>
                </td>
                <td className="whitespace-nowrap px-4 py-4 text-brand-grey">{formatDate(project.updatedAt)}</td>
                <td className="px-4 py-4">
                  <Link
                    href={`/admin/projects/${encodeURIComponent(project.id)}`}
                    aria-label={`View project ${project.projectNumber}`}
                    className="inline-flex rounded-md p-1.5 text-brand-blue hover:bg-brand-blue/5 focus-visible:outline-brand-blue"
                  >
                    <ArrowUpRight aria-hidden="true" className="size-4" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="space-y-3 md:hidden" aria-label="Projects">
        {projects.map((project) => (
          <li key={project.id}>
            <Link
              href={`/admin/projects/${encodeURIComponent(project.id)}`}
              className="block rounded-xl border border-brand-border bg-white p-4 shadow-sm transition-colors hover:border-brand-blue/40 focus-visible:outline-brand-blue"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-brand-black">{project.title}</p>
                  <p className="mt-1 truncate text-xs text-brand-grey">
                    {project.projectNumber}
                    {showClient && project.client ? ` · ${project.client.name}` : ""}
                  </p>
                </div>
                <AdminProjectStatusBadge status={project.status} />
              </div>
              <div className="mt-3 flex items-center justify-between gap-3 text-xs text-brand-grey">
                <span>Progress: {project.progress}%</span>
                <span>Updated {formatDate(project.updatedAt)}</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
