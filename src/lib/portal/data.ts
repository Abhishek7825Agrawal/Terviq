import "server-only";
import { redirect } from "next/navigation";
import { and } from "@prisma/orm-postgres/orm-client";
import { hashAdminPassword, verifyAdminPassword } from "@/lib/admin/password";
import { PROJECT_STATUSES, type ProjectStatus } from "@/lib/admin/project-status";
import { recordClientAuditEvent } from "@/lib/portal/audit";
import {
  createClientSession,
  PortalUnauthorizedError,
  requirePortalClient,
  revokeAllClientSessions,
} from "@/lib/portal/session";
import type { ValidatedPortalProfileInput } from "@/lib/portal/validation";
import { getDatabase } from "@/prisma/db";

export const PORTAL_PROJECT_PAGE_SIZE = 12;

async function requirePortalPageAccess() {
  try {
    return await requirePortalClient();
  } catch (error) {
    if (error instanceof PortalUnauthorizedError) redirect("/portal/login");
    throw error;
  }
}

export async function getPortalDashboardData() {
  const identity = await requirePortalPageAccess();
  const database = getDatabase();
  const now = new Date();

  const [groupedStatuses, recentProjects, upcomingDeadlines] = await Promise.all([
    database.orm.public.Project
      .where({ clientId: identity.clientId })
      .groupBy("status")
      .aggregate((a) => ({ count: a.count() })),
    database.orm.public.Project
      .where({ clientId: identity.clientId })
      .select("id", "projectNumber", "title", "status", "progress", "startDate", "targetDate", "updatedAt")
      .orderBy((p) => p.updatedAt.desc())
      .limit(5)
      .all(),
    database.orm.public.Project
      .where((p) =>
        and(
          p.clientId.eq(identity.clientId),
          p.status.in(["PLANNED", "IN_PROGRESS", "ON_HOLD"]),
          p.targetDate.gte(now),
        ),
      )
      .select("id", "projectNumber", "title", "status", "progress", "targetDate")
      .orderBy((p) => p.targetDate.asc())
      .limit(5)
      .all(),
  ]);

  const statusCounts = Object.fromEntries(PROJECT_STATUSES.map((s) => [s, 0])) as Record<ProjectStatus, number>;
  let totalProjects = 0;
  for (const row of groupedStatuses) {
    statusCounts[row.status] = row.count;
    totalProjects += row.count;
  }

  return {
    identity,
    stats: {
      totalProjects,
      inProgress: statusCounts.IN_PROGRESS,
      completed: statusCounts.COMPLETED,
      onHold: statusCounts.ON_HOLD,
      planned: statusCounts.PLANNED,
    },
    recentProjects,
    upcomingDeadlines,
  };
}

export async function getPortalProjectsPage(
  filters: { status: ProjectStatus | null },
  requestedPage: number,
) {
  const identity = await requirePortalPageAccess();
  const database = getDatabase();

  let collection = database.orm.public.Project.where({ clientId: identity.clientId });
  if (filters.status) {
    collection = collection.where({ status: filters.status });
  }

  const countResult = await collection.aggregate((a) => ({ count: a.count() }));
  const totalPages = Math.max(1, Math.ceil(countResult.count / PORTAL_PROJECT_PAGE_SIZE));
  const page = Math.min(Math.max(1, requestedPage), totalPages);

  const projects = await collection
    .select(
      "id",
      "projectNumber",
      "title",
      "description",
      "status",
      "progress",
      "startDate",
      "targetDate",
      "updatedAt",
    )
    .orderBy((p) => p.updatedAt.desc())
    .orderBy((p) => p.projectNumber.asc())
    .limit(PORTAL_PROJECT_PAGE_SIZE)
    .offset((page - 1) * PORTAL_PROJECT_PAGE_SIZE)
    .all();

  return { projects, page, totalPages, total: countResult.count };
}

export async function getPortalProjectDetail(projectId: string) {
  const identity = await requirePortalPageAccess();
  const normalizedId = projectId.trim();
  if (!normalizedId || normalizedId.length > 80) return null;

  return getDatabase().orm.public.Project
    .where((p) => and(p.id.eq(normalizedId), p.clientId.eq(identity.clientId)))
    .select(
      "id",
      "projectNumber",
      "title",
      "description",
      "budgetAmount",
      "currencyCode",
      "startDate",
      "targetDate",
      "status",
      "progress",
      "createdAt",
      "updatedAt",
    )
    .first();
}

export async function getPortalProfile() {
  const identity = await requirePortalPageAccess();
  const database = getDatabase();

  const [client, clientUser] = await Promise.all([
    database.orm.public.Client
      .where({ id: identity.clientId })
      .select("id", "clientNumber", "name", "primaryContactName", "email", "phone", "website", "createdAt")
      .first(),
    database.orm.public.ClientUser
      .where({ id: identity.clientUserId, clientId: identity.clientId })
      .select("id", "email", "displayName", "lastLoginAt", "createdAt", "updatedAt")
      .first(),
  ]);

  if (!client || !clientUser) redirect("/portal/login");
  return { client, clientUser };
}

export async function updatePortalProfile(clientUserId: string, input: ValidatedPortalProfileInput) {
  return getDatabase().transaction(async (tx) => {
    const clientUser = await tx.orm.public.ClientUser
      .where({ id: clientUserId })
      .forUpdate()
      .select("id", "clientId", "isActive")
      .first();

    if (!clientUser || !clientUser.isActive) return null;

    await tx.orm.public.ClientUser
      .where({ id: clientUser.id })
      .updateFirst({ displayName: input.displayName });

    await tx.orm.public.Client
      .where({ id: clientUser.clientId })
      .updateFirst({
        primaryContactName: input.primaryContactName,
        phone: input.phone,
        website: input.website,
      });

    await recordClientAuditEvent(
      {
        clientUserId: clientUser.id,
        action: "PORTAL_PROFILE_UPDATED",
        targetType: "CLIENT",
        targetId: clientUser.clientId,
        summary: "Updated client portal profile details.",
      },
      tx,
    );

    return {
      displayName: input.displayName,
      primaryContactName: input.primaryContactName,
      phone: input.phone,
      website: input.website,
    };
  });
}

export type PortalChangePasswordResult =
  | { ok: true; session: { token: string; expiresAt: Date } }
  | { ok: false; reason: "not_found" | "invalid_current_password" };

export async function changePortalPassword(
  clientUserId: string,
  currentPassword: string,
  newPassword: string,
): Promise<PortalChangePasswordResult> {
  const newHash = await hashAdminPassword(newPassword);

  return getDatabase().transaction(async (tx) => {
    const clientUser = await tx.orm.public.ClientUser
      .where({ id: clientUserId })
      .forUpdate()
      .select("id", "passwordHash", "isActive")
      .first();

    if (!clientUser || !clientUser.isActive) {
      return { ok: false, reason: "not_found" };
    }

    const valid = await verifyAdminPassword(clientUser.passwordHash, currentPassword);
    if (!valid) {
      return { ok: false, reason: "invalid_current_password" };
    }

    await tx.orm.public.ClientUser
      .where({ id: clientUser.id })
      .updateFirst({ passwordHash: newHash });

    await revokeAllClientSessions(clientUser.id, tx);
    const session = await createClientSession(clientUser.id, tx);

    await recordClientAuditEvent(
      {
        clientUserId: clientUser.id,
        action: "PORTAL_PASSWORD_CHANGED",
        targetType: "CLIENT_USER",
        targetId: clientUser.id,
        summary: "Changed client portal password and rotated active session.",
      },
      tx,
    );

    return { ok: true, session };
  });
}
