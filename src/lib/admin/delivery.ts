import "server-only";
import { recordAdminAuditEvent } from "@/lib/admin/audit";
import { isUniqueViolation } from "@/lib/admin/client-project-validation";
import type { RevisionRequestStatus } from "@/lib/admin/delivery-status";
import {
  newDeliverableKey,
  type DeliverableCreateInput,
  type DeliverableUpdateInput,
  type MilestoneCreateInput,
  type MilestoneUpdateInput,
  type RevisionAdminUpdateInput,
} from "@/lib/admin/delivery-validation";
import { getDatabase } from "@/prisma/db";

export async function getAdminProjectMilestones(projectId: string) {
  return getDatabase().orm.public.ProjectMilestone
    .where({ projectId })
    .select(
      "id",
      "projectId",
      "title",
      "description",
      "sortOrder",
      "startDate",
      "dueDate",
      "status",
      "progress",
      "completedAt",
      "createdAt",
      "updatedAt",
    )
    .orderBy((m) => m.sortOrder.asc())
    .orderBy((m) => m.createdAt.asc())
    .limit(100)
    .all();
}

export async function createProjectMilestone(
  projectId: string,
  adminId: string,
  input: MilestoneCreateInput,
) {
  return getDatabase().transaction(async (tx) => {
    const project = await tx.orm.public.Project
      .where({ id: projectId })
      .select("id", "projectNumber")
      .first();
    if (!project) return { kind: "project_not_found" as const };

    const milestone = await tx.orm.public.ProjectMilestone.create({
      projectId: project.id,
      title: input.title,
      description: input.description,
      sortOrder: input.sortOrder,
      startDate: input.startDate,
      dueDate: input.dueDate,
      status: input.status,
      progress: input.progress,
      completedAt: input.status === "COMPLETED" ? new Date() : null,
      createdByAdminUserId: adminId,
    });

    await recordAdminAuditEvent(
      {
        adminUserId: adminId,
        action: "MILESTONE_CREATED",
        targetType: "PROJECT_MILESTONE",
        targetId: milestone.id,
        summary: `Created milestone "${input.title}" for project ${project.projectNumber}.`,
      },
      tx,
    );

    return { kind: "created" as const, milestone };
  });
}

export async function updateProjectMilestone(
  projectId: string,
  milestoneId: string,
  adminId: string,
  input: MilestoneUpdateInput,
) {
  return getDatabase().transaction(async (tx) => {
    const existing = await tx.orm.public.ProjectMilestone
      .where({ id: milestoneId, projectId })
      .forUpdate()
      .select("id", "status", "completedAt")
      .first();
    if (!existing) return { kind: "not_found" as const };

    const completedAt =
      input.status === "COMPLETED"
        ? (existing.completedAt ?? new Date())
        : null;

    const milestone = await tx.orm.public.ProjectMilestone
      .where({ id: existing.id, projectId })
      .updateFirst({
        title: input.title,
        description: input.description,
        sortOrder: input.sortOrder,
        startDate: input.startDate,
        dueDate: input.dueDate,
        status: input.status,
        progress: input.progress,
        completedAt,
      });

    await recordAdminAuditEvent(
      {
        adminUserId: adminId,
        action: "MILESTONE_UPDATED",
        targetType: "PROJECT_MILESTONE",
        targetId: existing.id,
        summary: `Updated milestone "${input.title}" (${input.status}, ${input.progress}%).`,
      },
      tx,
    );

    return { kind: "updated" as const, milestone };
  });
}

export async function getAdminProjectDeliverables(projectId: string) {
  const database = getDatabase();
  const project = await database.orm.public.Project.where({ id: projectId }).select("id").first();
  if (!project) return null;

  return database.orm.public.ProjectDeliverable
    .where({ projectId: project.id })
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
    .include("reviewedByClient", (cu) => cu.select("id", "email", "displayName"))
    .orderBy((d) => d.deliverableKey.asc())
    .orderBy((d) => d.version.desc())
    .limit(200)
    .all();
}

export async function getAdminDeliverableDetail(projectId: string, deliverableId: string) {
  const database = getDatabase();
  const deliverable = await database.orm.public.ProjectDeliverable
    .where({ id: deliverableId, projectId })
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
    .include("reviewedByClient", (cu) => cu.select("id", "email", "displayName"))
    .first();

  if (!deliverable) return null;

  const versions = await database.orm.public.ProjectDeliverable
    .where({ projectId, deliverableKey: deliverable.deliverableKey })
    .select("id", "version", "title", "reviewStatus", "reviewedAt", "createdAt")
    .orderBy((d) => d.version.desc())
    .limit(100)
    .all();

  return { deliverable, versions };
}

export async function createProjectDeliverable(
  projectId: string,
  adminId: string,
  input: DeliverableCreateInput,
) {
  return getDatabase().transaction(async (tx) => {
    const project = await tx.orm.public.Project
      .where({ id: projectId })
      .forUpdate()
      .select("id", "clientId", "projectNumber")
      .first();
    if (!project) return { kind: "project_not_found" as const };

    if (input.milestoneId) {
      const milestone = await tx.orm.public.ProjectMilestone
        .where({ id: input.milestoneId, projectId: project.id })
        .select("id")
        .first();
      if (!milestone) return { kind: "invalid_milestone" as const };
    }

    const deliverableKey = input.deliverableKey ?? newDeliverableKey();
    let version = input.version;

    if (version === undefined) {
      const latest = await tx.orm.public.ProjectDeliverable
        .where({ projectId: project.id, deliverableKey })
        .select("version")
        .orderBy((d) => d.version.desc())
        .first();
      version = (latest?.version ?? 0) + 1;
    } else {
      const duplicate = await tx.orm.public.ProjectDeliverable
        .where({ projectId: project.id, deliverableKey, version })
        .select("id")
        .first();
      if (duplicate) return { kind: "duplicate_version" as const };
    }

    let deliverable;
    try {
      deliverable = await tx.orm.public.ProjectDeliverable.create({
        projectId: project.id,
        clientId: project.clientId,
        milestoneId: input.milestoneId,
        deliverableKey,
        version,
        title: input.title,
        description: input.description,
        storageKey: null,
        originalFileName: null,
        mimeType: null,
        byteSize: null,
        sha256Checksum: null,
        reviewStatus: "PENDING_REVIEW",
        reviewedByClientUserId: null,
        reviewedAt: null,
        createdByAdminUserId: adminId,
      });
    } catch (error) {
      if (isUniqueViolation(error)) return { kind: "duplicate_version" as const };
      throw error;
    }

    await recordAdminAuditEvent(
      {
        adminUserId: adminId,
        action: "DELIVERABLE_CREATED",
        targetType: "PROJECT_DELIVERABLE",
        targetId: deliverable.id,
        summary: `Created deliverable "${input.title}" (${deliverableKey} v${version}) for ${project.projectNumber}.`,
      },
      tx,
    );

    return { kind: "created" as const, deliverable };
  });
}

export async function updateProjectDeliverable(
  projectId: string,
  deliverableId: string,
  adminId: string,
  input: DeliverableUpdateInput,
) {
  return getDatabase().transaction(async (tx) => {
    const existing = await tx.orm.public.ProjectDeliverable
      .where({ id: deliverableId, projectId })
      .forUpdate()
      .select("id", "deliverableKey", "version")
      .first();
    if (!existing) return { kind: "not_found" as const };

    if (input.milestoneId) {
      const milestone = await tx.orm.public.ProjectMilestone
        .where({ id: input.milestoneId, projectId })
        .select("id")
        .first();
      if (!milestone) return { kind: "invalid_milestone" as const };
    }

    const deliverable = await tx.orm.public.ProjectDeliverable
      .where({ id: existing.id, projectId })
      .updateFirst({
        title: input.title,
        description: input.description,
        milestoneId: input.milestoneId,
      });

    await recordAdminAuditEvent(
      {
        adminUserId: adminId,
        action: "DELIVERABLE_UPDATED",
        targetType: "PROJECT_DELIVERABLE",
        targetId: existing.id,
        summary: `Updated deliverable "${input.title}" (${existing.deliverableKey} v${existing.version}).`,
      },
      tx,
    );

    return { kind: "updated" as const, deliverable };
  });
}

export async function getAdminProjectRevisions(projectId: string, status: RevisionRequestStatus | null) {
  const database = getDatabase();
  const project = await database.orm.public.Project.where({ id: projectId }).select("id").first();
  if (!project) return null;

  let query = database.orm.public.DeliverableRevisionRequest.where({ projectId: project.id });
  if (status) query = query.where({ status });

  return query
    .select("id", "projectId", "deliverableId", "description", "status", "adminResponse", "resolvedAt", "createdAt", "updatedAt")
    .include("deliverable", (d) => d.select("id", "title", "deliverableKey", "version"))
    .include("clientUser", (cu) => cu.select("id", "email", "displayName"))
    .include("reviewedByAdmin", (a) => a.select("email", "displayName"))
    .orderBy((r) => r.createdAt.desc())
    .limit(200)
    .all();
}

export async function updateRevisionRequest(
  projectId: string,
  revisionId: string,
  adminId: string,
  input: RevisionAdminUpdateInput,
) {
  return getDatabase().transaction(async (tx) => {
    const existing = await tx.orm.public.DeliverableRevisionRequest
      .where({ id: revisionId, projectId })
      .forUpdate()
      .select("id", "deliverableId", "status")
      .first();
    if (!existing) return { kind: "not_found" as const };

    const resolvedAt =
      input.status === "RESOLVED" || input.status === "DECLINED"
        ? new Date()
        : null;

    const revision = await tx.orm.public.DeliverableRevisionRequest
      .where({ id: existing.id, projectId })
      .updateFirst({
        status: input.status,
        adminResponse: input.adminResponse,
        reviewedByAdminUserId: adminId,
        resolvedAt,
      });

    await recordAdminAuditEvent(
      {
        adminUserId: adminId,
        action: "REVISION_REQUEST_UPDATED",
        targetType: "DELIVERABLE_REVISION_REQUEST",
        targetId: existing.id,
        summary: `Updated revision request status to ${input.status}.`,
      },
      tx,
    );

    return { kind: "updated" as const, revision };
  });
}
