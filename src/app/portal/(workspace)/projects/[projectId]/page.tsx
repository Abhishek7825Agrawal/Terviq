import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { MilestoneStatusBadge, RevisionStatusBadge } from "@/components/admin/AdminDeliveryBadges";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminProjectStatusBadge } from "@/components/admin/AdminProjectStatusBadge";
import { PortalDeliverablesPanel } from "@/components/portal/PortalDeliverablesPanel";
import { getPortalProjectDetail } from "@/lib/portal/data";
import { getPortalProjectDeliverables, getPortalProjectMilestones } from "@/lib/portal/delivery";
import { requirePortalClient } from "@/lib/portal/session";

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
  return {
    title: `Project ${projectId.slice(0, 8)} | Terviq Technologies Client Portal`,
    robots: { index: false, follow: false },
  };
}

export default async function PortalProjectDetailPage({ params }: { params: RouteParams }) {
  const { projectId } = await params;
  const project = await getPortalProjectDetail(projectId);
  if (!project) notFound();

  const identity = await requirePortalClient();
  const [milestones, deliveryData] = await Promise.all([
    getPortalProjectMilestones(project.id, identity.clientId),
    getPortalProjectDeliverables(project.id, identity.clientId),
  ]);

  const budgetDisplay =
    project.budgetAmount && project.currencyCode
      ? `${project.currencyCode} ${Number(project.budgetAmount.toFixed(2)).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
      : null;

  const deliverableList = deliveryData?.deliverables ?? [];
  const revisionList = deliveryData?.revisions ?? [];
  const deliverableMap = new Map(deliverableList.map((d) => [d.id, d]));

  return (
    <div className="space-y-6">
      <Link
        href="/portal/projects"
        className="inline-flex min-h-9 items-center gap-2 rounded-md text-sm font-semibold text-brand-grey hover:text-brand-blue"
      >
        <ArrowLeft aria-hidden="true" className="size-4" /> Back to projects
      </Link>

      <AdminPageHeader
        eyebrow={project.projectNumber}
        title={project.title}
        description={`Last updated ${dateTime(project.updatedAt)}`}
        action={<AdminProjectStatusBadge status={project.status} />}
      />

      <section className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-6" aria-labelledby="portal-project-details">
        <h2 id="portal-project-details" className="text-lg font-semibold text-brand-black">Project overview</h2>
        <dl className="mt-4 divide-y divide-brand-border text-sm">
          <div className="py-3 sm:grid sm:grid-cols-[200px_minmax(0,1fr)] sm:gap-5">
            <dt className="text-xs font-semibold uppercase tracking-wide text-brand-grey">Description</dt>
            <dd className="mt-1 whitespace-pre-wrap break-words leading-6 text-brand-black sm:mt-0">{project.description}</dd>
          </div>
          <div className="py-3 sm:grid sm:grid-cols-[200px_minmax(0,1fr)] sm:gap-5">
            <dt className="text-xs font-semibold uppercase tracking-wide text-brand-grey">Progress</dt>
            <dd className="mt-1 sm:mt-0">
              <div className="flex items-center gap-3">
                <div className="h-2.5 w-40 overflow-hidden rounded-full bg-brand-off-white">
                  <div className="h-full rounded-full bg-brand-blue" style={{ width: `${project.progress}%` }} />
                </div>
                <span className="font-semibold tabular-nums text-brand-black">{project.progress}%</span>
              </div>
            </dd>
          </div>
          <div className="py-3 sm:grid sm:grid-cols-[200px_minmax(0,1fr)] sm:gap-5">
            <dt className="text-xs font-semibold uppercase tracking-wide text-brand-grey">Start date</dt>
            <dd className="mt-1 text-brand-black sm:mt-0">{formatDate(project.startDate)}</dd>
          </div>
          <div className="py-3 sm:grid sm:grid-cols-[200px_minmax(0,1fr)] sm:gap-5">
            <dt className="text-xs font-semibold uppercase tracking-wide text-brand-grey">Expected completion</dt>
            <dd className="mt-1 text-brand-black sm:mt-0">{formatDate(project.targetDate)}</dd>
          </div>
          {budgetDisplay && (
            <div className="py-3 sm:grid sm:grid-cols-[200px_minmax(0,1fr)] sm:gap-5">
              <dt className="text-xs font-semibold uppercase tracking-wide text-brand-grey">Approved budget</dt>
              <dd className="mt-1 font-medium tabular-nums text-brand-black sm:mt-0">{budgetDisplay}</dd>
            </div>
          )}
        </dl>
      </section>

      <section className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-6" aria-labelledby="portal-milestones-heading">
        <h2 id="portal-milestones-heading" className="text-lg font-semibold text-brand-black">Milestone timeline</h2>
        <p className="mt-1 text-sm text-brand-grey">Read-only delivery schedule managed by your Terviq team.</p>
        {!milestones || milestones.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-brand-border bg-brand-off-white/60 px-5 py-8 text-center">
            <p className="font-medium text-brand-black">No milestones scheduled yet</p>
            <p className="mt-1 text-sm text-brand-grey">Project milestones will appear here once defined.</p>
          </div>
        ) : (
          <ul className="mt-4 space-y-3">
            {milestones.map((m) => (
              <li key={m.id} className="rounded-xl border border-brand-border bg-white p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-brand-black">{m.title}</p>
                    <p className="mt-0.5 text-xs text-brand-grey">
                      {formatDate(m.startDate)} → {formatDate(m.dueDate)}
                    </p>
                  </div>
                  <MilestoneStatusBadge status={m.status} />
                </div>
                {m.description && <p className="mt-2 text-sm text-brand-grey">{m.description}</p>}
                <div className="mt-3 flex items-center gap-3">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-brand-off-white">
                    <div className="h-full rounded-full bg-brand-blue" style={{ width: `${m.progress}%` }} />
                  </div>
                  <span className="text-xs font-semibold tabular-nums text-brand-grey">{m.progress}%</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-6" aria-labelledby="portal-deliverables-heading">
        <h2 id="portal-deliverables-heading" className="text-lg font-semibold text-brand-black">Deliverables</h2>
        <p className="mt-1 text-sm text-brand-grey">Review deliverable versions, approve completed work or request revisions.</p>
        <PortalDeliverablesPanel
          projectId={project.id}
          deliverables={deliverableList.map((d) => ({
            id: d.id,
            deliverableKey: d.deliverableKey,
            version: d.version,
            title: d.title,
            description: d.description,
            milestoneId: d.milestoneId,
            reviewStatus: d.reviewStatus,
            reviewedAt: d.reviewedAt?.toISOString() ?? null,
          }))}
          milestones={(milestones ?? []).map((m) => ({ id: m.id, title: m.title }))}
          revisions={revisionList.map((r) => ({
            id: r.id,
            deliverableId: r.deliverableId,
            status: r.status,
          }))}
        />
      </section>

      <section className="rounded-2xl border border-brand-border bg-white p-4 shadow-sm sm:p-6" aria-labelledby="portal-revisions-heading">
        <h2 id="portal-revisions-heading" className="text-lg font-semibold text-brand-black">Revision history</h2>
        <p className="mt-1 text-sm text-brand-grey">Status and responses for your submitted revision requests.</p>
        {revisionList.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-brand-border bg-brand-off-white/60 px-5 py-8 text-center">
            <p className="font-medium text-brand-black">No revision requests</p>
            <p className="mt-1 text-sm text-brand-grey">Any revision requests you submit will be tracked here.</p>
          </div>
        ) : (
          <ul className="mt-4 space-y-3">
            {revisionList.map((rev) => {
              const dlv = deliverableMap.get(rev.deliverableId);
              return (
                <li key={rev.id} className="rounded-xl border border-brand-border bg-white p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-brand-black">
                        {dlv ? `${dlv.title} (v${dlv.version})` : "Deliverable"}
                      </p>
                      <p className="mt-0.5 text-xs text-brand-grey">
                        Submitted {dateTime(rev.createdAt)} · Updated {dateTime(rev.updatedAt)}
                      </p>
                    </div>
                    <RevisionStatusBadge status={rev.status} />
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-brand-black">{rev.description}</p>
                  {rev.adminResponse && (
                    <div className="mt-3 rounded-lg border border-brand-border bg-brand-off-white/60 px-3.5 py-2.5 text-sm">
                      <p className="text-xs font-semibold uppercase tracking-wide text-brand-blue">Terviq response</p>
                      <p className="mt-1 whitespace-pre-wrap text-brand-black">{rev.adminResponse}</p>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
