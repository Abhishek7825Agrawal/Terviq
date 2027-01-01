import "server-only";
import { and } from "@prisma/orm-postgres/orm-client";
import { recordClientAuditEvent } from "@/lib/portal/audit";
import { getDatabase } from "@/prisma/db";

export async function getPortalProjectMilestones(projectId: string, clientId: string) {
  const database = getDatabase();
  const project = await database.orm.public.Project
    .where((p) => and(p.id.eq(projectId), p.clientId.eq(clientId)))
    .select("id")
    .first();
  if (!project) return null;

  return database.orm.public.ProjectMilestone
    .where({ projectId: project.id })
    .select("id", "title", "description", "sortOrder", "startDate", "dueDate", "status", "progress")
    .orderBy((m) => m.sortOrder.asc())
    .orderBy((m) => m.createdAt.asc())
    .limit(100)
    .all();
}

export async function getPortalProjectDeliverables(projectId: string, clientId: string) {
  const database = getDatabase();
  const project = await database.orm.public.Project
    .where((p) => and(p.id.eq(projectId), p.clientId.eq(clientId)))
    .select("id")
    .first();
  if (!project) return null;

  const [deliverables, revisions] = await Promise.all([
    database.orm.public.ProjectDeliverable
      .where((d) => and(d.projectId.eq(project.id), d.clientId.eq(clientId)))
      .select(
        "id",
        "projectId",
        "milestoneId",
        "deliverableKey",
        "version",
        "title",
        "description",
        "reviewStatus",
        "reviewedAt",
        "createdAt",
        "updatedAt",
      )
      .orderBy((d) => d.deliverableKey.asc())
      .orderBy((d) => d.version.desc())
      .limit(200)
      .all(),
    database.orm.public.DeliverableRevisionRequest
      .where((r) => and(r.projectId.eq(project.id), r.clientId.eq(clientId)))
      .select("id", "deliverableId", "description", "status", "adminResponse", "resolvedAt", "createdAt", "updatedAt")
      .orderBy((r) => r.createdAt.desc())
      .limit(200)
      .all(),
  ]);

  return { deliverables, revisions };
}

export async function getPortalDeliverableRevisions(
  projectId: string,
  deliverableId: string,
  clientId: string,
) {
  const database = getDatabase();
  const deliverable = await database.orm.public.ProjectDeliverable
    .where((d) => and(d.id.eq(deliverableId), d.projectId.eq(projectId), d.clientId.eq(clientId)))
    .select("id")
    .first();
  if (!deliverable) return null;

  return database.orm.public.DeliverableRevisionRequest
    .where((r) => and(r.deliverableId.eq(deliverable.id), r.projectId.eq(projectId), r.clientId.eq(clientId)))
    .select("id", "deliverableId", "description", "status", "adminResponse", "resolvedAt", "createdAt", "updatedAt")
    .orderBy((r) => r.createdAt.desc())
    .limit(100)
    .all();
}

export async function approvePortalDeliverable(
  projectId: string,
  deliverableId: string,
  clientUserId: string,
) {
  return getDatabase().transaction(async (tx) => {
    const clientUser = await tx.orm.public.ClientUser
      .where({ id: clientUserId })
      .select("id", "clientId", "isActive")
      .first();
    if (!clientUser || !clientUser.isActive) return { kind: "unauthorized" as const };

    const deliverable = await tx.orm.public.ProjectDeliverable
      .where((d) => and(d.id.eq(deliverableId), d.projectId.eq(projectId), d.clientId.eq(clientUser.clientId)))
      .forUpdate()
      .select("id", "title", "deliverableKey", "version", "reviewStatus")
      .first();
    if (!deliverable) return { kind: "not_found" as const };
    if (deliverable.reviewStatus === "APPROVED") return { kind: "already_approved" as const };

    const now = new Date();
    const updated = await tx.orm.public.ProjectDeliverable
      .where((d) => and(d.id.eq(deliverable.id), d.projectId.eq(projectId), d.clientId.eq(clientUser.clientId)))
      .updateFirst({
        reviewStatus: "APPROVED",
        reviewedAt: now,
        reviewedByClientUserId: clientUser.id,
      });

    await recordClientAuditEvent(
      {
        clientUserId: clientUser.id,
        action: "DELIVERABLE_APPROVED",
        targetType: "PROJECT_DELIVERABLE",
        targetId: deliverable.id,
        summary: `Approved deliverable "${deliverable.title}" (${deliverable.deliverableKey} v${deliverable.version}).`,
      },
      tx,
    );

    return { kind: "approved" as const, deliverable: updated };
  });
}

export async function submitPortalRevisionRequest(
  projectId: string,
  deliverableId: string,
  clientUserId: string,
  description: string,
) {
  return getDatabase().transaction(async (tx) => {
    const clientUser = await tx.orm.public.ClientUser
      .where({ id: clientUserId })
      .select("id", "clientId", "isActive")
      .first();
    if (!clientUser || !clientUser.isActive) return { kind: "unauthorized" as const };

    const deliverable = await tx.orm.public.ProjectDeliverable
      .where((d) => and(d.id.eq(deliverableId), d.projectId.eq(projectId), d.clientId.eq(clientUser.clientId)))
      .forUpdate()
      .select("id", "title", "deliverableKey", "version", "reviewStatus")
      .first();
    if (!deliverable) return { kind: "not_found" as const };
    if (deliverable.reviewStatus === "APPROVED") return { kind: "already_approved" as const };

    const activeRevision = await tx.orm.public.DeliverableRevisionRequest
      .where((r) =>
        and(
          r.deliverableId.eq(deliverable.id),
          r.projectId.eq(projectId),
          r.status.in(["OPEN", "IN_REVIEW"]),
        ),
      )
      .select("id")
      .first();
    if (activeRevision) return { kind: "active_revision_exists" as const };

    const now = new Date();
    const revision = await tx.orm.public.DeliverableRevisionRequest.create({
      projectId,
      deliverableId: deliverable.id,
      clientId: clientUser.clientId,
      clientUserId: clientUser.id,
      description,
      status: "OPEN",
    });

    await tx.orm.public.ProjectDeliverable
      .where((d) => and(d.id.eq(deliverable.id), d.projectId.eq(projectId), d.clientId.eq(clientUser.clientId)))
      .updateFirst({
        reviewStatus: "REVISION_REQUESTED",
        reviewedAt: now,
        reviewedByClientUserId: clientUser.id,
      });

    await recordClientAuditEvent(
      {
        clientUserId: clientUser.id,
        action: "REVISION_REQUEST_SUBMITTED",
        targetType: "DELIVERABLE_REVISION_REQUEST",
        targetId: revision.id,
        summary: `Submitted revision request for "${deliverable.title}" (${deliverable.deliverableKey} v${deliverable.version}).`,
      },
      tx,
    );

    return { kind: "created" as const, revision };
  });
}
