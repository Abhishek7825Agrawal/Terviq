import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Mail, Phone } from "lucide-react";
import { notFound } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminProjectDeliverablesPanel } from "@/components/admin/AdminProjectDeliverablesPanel";
import { AdminProjectForm } from "@/components/admin/AdminProjectForm";
import { AdminProjectMilestonesPanel } from "@/components/admin/AdminProjectMilestonesPanel";
import { AdminProjectRevisionsPanel } from "@/components/admin/AdminProjectRevisionsPanel";
import { AdminProjectStatusBadge } from "@/components/admin/AdminProjectStatusBadge";
import {
  getAdminProjectDeliverables,
  getAdminProjectMilestones,
  getAdminProjectRevisions,
} from "@/lib/admin/delivery";
import { getAdminProjectDetail } from "@/lib/admin/projects";

type RouteParams = Promise<{ projectId: string }>;

function formatDate(value: Date | null) {
  if (!value) return "Not set";
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(value);
}

function dateTime(value: Date) {
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(value);
}

export async function generateMetadata({ params }: { params: RouteParams }) {
  const { projectId } = await params;
  return { title: `Project ${projectId.slice(0, 8)} | Terviq Technologies Admin`, robots: { index: false, follow: false } };
}

export default async function AdminProjectDetailPage({ params }: { params: RouteParams }) {
  const { projectId } = await params;
  const project = await getAdminProjectDetail(projectId);
  if (!project) notFound();

  const [milestones, deliverables, revisions] = await Promise.all([
    getAdminProjectMilestones(project.id),
    getAdminProjectDeliverables(project.id),
    getAdminProjectRevisions(project.id, null),
  ]);

  const budgetDisplay =
    project.budgetAmount && project.currencyCode
      ? `${project.currencyCode} ${project.budgetAmount.toFixed(2)}`
      : "Not set";

  return (
    <>
      <Link
        href="/admin/projects"
        className="mb-5 inline-flex min-h-9 items-center gap-2 rounded-md text-sm font-semibold text-brand-grey hover:text-brand-blue focus-visible:outline-brand-blue"
      >
        <ArrowLeft aria-hidden="true" className="size-4" /> Back to projects
      </Link>
      <AdminPageHeader
        eyebrow={project.projectNumber}
        title={project.title}
        description={`Updated ${dateTime(project.updatedAt)}${project.createdByAdmin?.email ? ` · Created by ${project.createdByAdmin.email}` : ""}`}
        action={<AdminProjectStatusBadge status={project.status} />}
      />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-5">
          <section className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-6" aria-labelledby="project-summary-heading">
            <h2 id="project-summary-heading" className="text-lg font-semibold text-brand-black">Project overview</h2>
            <dl className="mt-3 divide-y divide-brand-border text-sm">
              <div className="py-3 sm:grid sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-5">
                <dt className="text-xs font-semibold uppercase tracking-wide text-brand-grey">Description</dt>
                <dd className="mt-1 whitespace-pre-wrap break-words leading-6 text-brand-black sm:mt-0">{project.description}</dd>
              </div>
              <div className="py-3 sm:grid sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-5">
                <dt className="text-xs font-semibold uppercase tracking-wide text-brand-grey">Budget</dt>
                <dd className="mt-1 font-medium tabular-nums text-brand-black sm:mt-0">{budgetDisplay}</dd>
              </div>
              <div className="py-3 sm:grid sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-5">
                <dt className="text-xs font-semibold uppercase tracking-wide text-brand-grey">Timeline</dt>
                <dd className="mt-1 text-brand-black sm:mt-0">
                  {formatDate(project.startDate)} → {formatDate(project.targetDate)}
                </dd>
              </div>
              <div className="py-3 sm:grid sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-5">
                <dt className="text-xs font-semibold uppercase tracking-wide text-brand-grey">Progress</dt>
                <dd className="mt-1 sm:mt-0">
                  <div className="flex items-center gap-3">
                    <div className="h-2.5 w-36 overflow-hidden rounded-full bg-brand-off-white">
                      <div className="h-full rounded-full bg-brand-blue" style={{ width: `${project.progress}%` }} />
                    </div>
                    <span className="font-semibold tabular-nums text-brand-black">{project.progress}%</span>
                  </div>
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-6" aria-labelledby="edit-project-heading">
            <div className="mb-4">
              <h2 id="edit-project-heading" className="text-lg font-semibold text-brand-black">Edit project</h2>
              <p className="mt-1 text-sm text-brand-grey">Update scope, budget, schedule, status or delivery progress.</p>
            </div>
            <AdminProjectForm
              mode="edit"
              initialProject={{
                id: project.id,
                title: project.title,
                description: project.description,
                budgetAmount: project.budgetAmount ? project.budgetAmount.toFixed(2) : null,
                currencyCode: project.currencyCode,
                startDate: project.startDate ? project.startDate.toISOString().slice(0, 10) : null,
                targetDate: project.targetDate ? project.targetDate.toISOString().slice(0, 10) : null,
                status: project.status,
                progress: project.progress,
              }}
            />
          </section>

          <AdminProjectMilestonesPanel
            projectId={project.id}
            milestones={milestones.map((m) => ({
              id: m.id,
              title: m.title,
              description: m.description,
              sortOrder: m.sortOrder,
              startDate: m.startDate ? m.startDate.toISOString().slice(0, 10) : null,
              dueDate: m.dueDate ? m.dueDate.toISOString().slice(0, 10) : null,
              status: m.status,
              progress: m.progress,
            }))}
          />

          <AdminProjectDeliverablesPanel
            projectId={project.id}
            milestones={milestones.map((m) => ({ id: m.id, title: m.title }))}
            deliverables={(deliverables ?? []).map((d) => ({
              id: d.id,
              deliverableKey: d.deliverableKey,
              version: d.version,
              title: d.title,
              description: d.description,
              milestoneId: d.milestoneId,
              reviewStatus: d.reviewStatus,
              reviewedAt: d.reviewedAt?.toISOString() ?? null,
              createdAt: d.createdAt.toISOString(),
            }))}
          />

          <AdminProjectRevisionsPanel
            projectId={project.id}
            revisions={(revisions ?? []).map((r) => ({
              id: r.id,
              description: r.description,
              status: r.status,
              adminResponse: r.adminResponse,
              createdAt: r.createdAt.toISOString(),
              resolvedAt: r.resolvedAt?.toISOString() ?? null,
              deliverable: r.deliverable,
              clientUser: r.clientUser,
            }))}
          />
        </div>

        <aside className="space-y-5">
          {project.client && (
            <section className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-5" aria-labelledby="project-client-heading">
              <h2 id="project-client-heading" className="text-base font-semibold text-brand-black">Client</h2>
              <p className="mt-3 text-xs font-semibold tabular-nums text-brand-grey">{project.client.clientNumber}</p>
              <p className="mt-1 text-base font-semibold text-brand-black">{project.client.name}</p>
              <p className="mt-1 text-sm text-brand-grey">{project.client.primaryContactName}</p>
              <a href={`mailto:${project.client.email}`} className="mt-4 flex min-w-0 items-start gap-3 text-sm text-brand-black hover:text-brand-blue">
                <Mail aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-blue" />
                <span className="break-all">{project.client.email}</span>
              </a>
              <a href={`tel:${project.client.phone.replace(/[^+\d]/g, "")}`} className="mt-3 flex items-start gap-3 text-sm text-brand-black hover:text-brand-blue">
                <Phone aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-blue" />
                <span>{project.client.phone}</span>
              </a>
              <Link
                href={`/admin/clients/${encodeURIComponent(project.client.id)}`}
                className="mt-4 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-brand-border px-4 text-sm font-semibold text-brand-black hover:border-brand-blue hover:text-brand-blue"
              >
                Open client profile <ArrowUpRight aria-hidden="true" className="size-4" />
              </Link>
            </section>
          )}
        </aside>
      </div>
    </>
  );
}
