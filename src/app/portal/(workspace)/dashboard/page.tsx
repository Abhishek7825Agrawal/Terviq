import Link from "next/link";
import { ArrowUpRight, CalendarClock, CheckCircle2, FolderKanban, Layers, PauseCircle } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminProjectStatusBadge } from "@/components/admin/AdminProjectStatusBadge";
import { AdminStatCard } from "@/components/admin/AdminStatCard";
import { getPortalDashboardData } from "@/lib/portal/data";

export const metadata = { title: "Portal Dashboard | Terviq Technologies" };

function formatDate(value: Date | null) {
  if (!value) return "Not set";
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(value);
}

export default async function PortalDashboardPage() {
  const { identity, stats, recentProjects, upcomingDeadlines } = await getPortalDashboardData();
  const greetingName = identity.displayName || identity.clientName;

  return (
    <div className="space-y-6 sm:space-y-8">
      <AdminPageHeader
        eyebrow={identity.clientNumber}
        title={`Welcome, ${greetingName}`}
        description="Track your assigned projects, delivery progress and upcoming target dates."
      />

      <section aria-label="Project overview" className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <AdminStatCard label="Assigned projects" value={stats.totalProjects} icon={FolderKanban} tone="blue" />
        <AdminStatCard label="In progress" value={stats.inProgress} icon={Layers} tone="blue" />
        <AdminStatCard label="Completed" value={stats.completed} icon={CheckCircle2} tone="success" />
        <AdminStatCard label="On hold" value={stats.onHold} icon={PauseCircle} tone="neutral" />
      </section>

      <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-6" aria-labelledby="portal-recent-projects">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 id="portal-recent-projects" className="text-lg font-semibold text-brand-black">Recent projects</h2>
              <p className="mt-1 text-sm text-brand-grey">Latest updates across your active engagements.</p>
            </div>
            <Link href="/portal/projects" className="text-sm font-semibold text-brand-blue hover:text-brand-blue-hover">
              View all
            </Link>
          </div>

          {recentProjects.length === 0 ? (
            <div className="mt-5 rounded-xl border border-dashed border-brand-border bg-brand-off-white/60 px-5 py-10 text-center">
              <p className="font-medium text-brand-black">No projects assigned yet</p>
              <p className="mt-1 text-sm text-brand-grey">Projects created for your account will appear here.</p>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-brand-border">
              {recentProjects.map((project) => (
                <li key={project.id} className="py-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        href={`/portal/projects/${encodeURIComponent(project.id)}`}
                        className="block truncate text-sm font-semibold text-brand-black hover:text-brand-blue"
                      >
                        {project.title}
                      </Link>
                      <p className="mt-0.5 text-xs text-brand-grey">
                        {project.projectNumber} · Target {formatDate(project.targetDate)}
                      </p>
                    </div>
                    <AdminProjectStatusBadge status={project.status} />
                  </div>
                  <div className="mt-2.5 flex items-center gap-3">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-brand-off-white">
                      <div className="h-full rounded-full bg-brand-blue" style={{ width: `${project.progress}%` }} />
                    </div>
                    <span className="text-xs font-semibold tabular-nums text-brand-grey">{project.progress}%</span>
                    <Link
                      href={`/portal/projects/${encodeURIComponent(project.id)}`}
                      aria-label={`View ${project.title}`}
                      className="rounded-md p-1 text-brand-blue hover:bg-brand-blue/5"
                    >
                      <ArrowUpRight aria-hidden="true" className="size-4" />
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-6" aria-labelledby="portal-deadlines">
          <div className="flex items-center gap-2">
            <CalendarClock aria-hidden="true" className="size-5 text-brand-blue" />
            <h2 id="portal-deadlines" className="text-lg font-semibold text-brand-black">Upcoming target dates</h2>
          </div>
          {upcomingDeadlines.length === 0 ? (
            <p className="mt-4 text-sm text-brand-grey">No upcoming project target dates scheduled.</p>
          ) : (
            <ul className="mt-4 divide-y divide-brand-border">
              {upcomingDeadlines.map((project) => (
                <li key={project.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <Link
                      href={`/portal/projects/${encodeURIComponent(project.id)}`}
                      className="block truncate text-sm font-semibold text-brand-black hover:text-brand-blue"
                    >
                      {project.title}
                    </Link>
                    <p className="text-xs text-brand-grey">{project.projectNumber}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-xs font-semibold text-brand-black">{formatDate(project.targetDate)}</p>
                    <p className="text-xs tabular-nums text-brand-grey">{project.progress}%</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
