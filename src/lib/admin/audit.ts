import "server-only";
import { redirect } from "next/navigation";
import { AdminUnauthorizedError, requireAdmin } from "@/lib/admin/session";
import { getDatabase } from "@/prisma/db";
import { getPgPool } from "@/prisma/pool";
import type { Contract } from "@/prisma/contract.d.js";

export type AdminAuditAction =
  Contract["domain"]["namespaces"]["public"]["enum"]["AdminAuditAction"]["members"][number]["name"];

export type ActivityFilterAction = AdminAuditAction | "ENQUIRY_STATUS_CHANGED";

export const ADMIN_AUDIT_ACTIONS = [
  "ADMIN_LOGIN",
  "ADMIN_LOGOUT",
  "ADMIN_PROFILE_UPDATED",
  "ADMIN_PASSWORD_CHANGED",
  "CLIENT_UPDATED",
  "CLIENT_PORTAL_ACCESS_PROVISIONED",
  "CLIENT_PORTAL_ACCESS_UPDATED",
  "PROJECT_CREATED",
  "PROJECT_UPDATED",
  "MILESTONE_CREATED",
  "MILESTONE_UPDATED",
  "DELIVERABLE_CREATED",
  "DELIVERABLE_UPDATED",
  "REVISION_REQUEST_UPDATED",
  "ENQUIRY_CONVERTED",
  "BUSINESS_PROFILE_UPDATED",
] as const satisfies readonly AdminAuditAction[];

export const ACTIVITY_ACTION_LABELS: Record<ActivityFilterAction, string> = {
  ADMIN_LOGIN: "Admin sign-in",
  ADMIN_LOGOUT: "Admin sign-out",
  ADMIN_PROFILE_UPDATED: "Profile updated",
  ADMIN_PASSWORD_CHANGED: "Password changed",
  CLIENT_UPDATED: "Client updated",
  CLIENT_PORTAL_ACCESS_PROVISIONED: "Portal access provisioned",
  CLIENT_PORTAL_ACCESS_UPDATED: "Portal access updated",
  PROJECT_CREATED: "Project created",
  PROJECT_UPDATED: "Project updated",
  MILESTONE_CREATED: "Milestone created",
  MILESTONE_UPDATED: "Milestone updated",
  DELIVERABLE_CREATED: "Deliverable created",
  DELIVERABLE_UPDATED: "Deliverable updated",
  REVISION_REQUEST_UPDATED: "Revision request updated",
  ENQUIRY_CONVERTED: "Enquiry converted",
  BUSINESS_PROFILE_UPDATED: "Business profile updated",
  ENQUIRY_STATUS_CHANGED: "Enquiry status changed",
};

export const ADMIN_AUDIT_PAGE_SIZE = 20;

type DatabaseClient = ReturnType<typeof getDatabase>;
type DatabaseExecutor = Pick<DatabaseClient, "orm">;

export async function recordAdminAuditEvent(
  input: {
    adminUserId: string;
    action: AdminAuditAction;
    targetType: string;
    targetId?: string | null;
    summary: string;
  },
  executor: DatabaseExecutor = getDatabase(),
) {
  const summary = input.summary.trim().slice(0, 240);
  await executor.orm.public.AdminAuditLog.create({
    adminUserId: input.adminUserId,
    action: input.action,
    targetType: input.targetType.trim().slice(0, 60),
    targetId: input.targetId?.trim().slice(0, 80) || null,
    summary,
  });
}

export type AdminActivityItem = {
  id: string;
  action: ActivityFilterAction;
  targetType: string;
  targetId: string | null;
  summary: string;
  createdAt: Date;
  actorEmail: string;
  actorDisplayName: string | null;
};

export async function getAdminActivityHistory(
  filters: { action?: ActivityFilterAction | null },
  requestedPage: number,
) {
  try {
    await requireAdmin();
  } catch (error) {
    if (error instanceof AdminUnauthorizedError) redirect("/admin/login");
    throw error;
  }

  const pool = getPgPool();
  const action = filters.action ?? null;
  const params: unknown[] = [];
  let whereClause = "";
  if (action) {
    params.push(action);
    whereClause = `WHERE combined.action = $1`;
  }

  const unionSql = `
    SELECT
      l.id AS id,
      l.action AS action,
      l."targetType" AS target_type,
      l."targetId" AS target_id,
      l.summary AS summary,
      l."createdAt" AS created_at,
      u.email AS actor_email,
      u."displayName" AS actor_display_name
    FROM public."AdminAuditLog" l
    JOIN public."AdminUser" u ON u.id = l."adminUserId"
    UNION ALL
    SELECT
      s.id AS id,
      'ENQUIRY_STATUS_CHANGED' AS action,
      'ENQUIRY' AS target_type,
      e."enquiryNumber" AS target_id,
      'Changed enquiry ' || e."enquiryNumber" || ' status from ' || s."previousStatus" || ' to ' || s."newStatus" || '.' AS summary,
      s."changedAt" AS created_at,
      u.email AS actor_email,
      u."displayName" AS actor_display_name
    FROM public."EnquiryStatusChange" s
    JOIN public."AdminUser" u ON u.id = s."adminUserId"
    JOIN public."Enquiry" e ON e.id = s."enquiryId"
  `;

  const countResult = await pool.query<{ total: number }>(
    `SELECT count(*)::int AS total FROM (${unionSql}) combined ${whereClause}`,
    params,
  );
  const total = countResult.rows[0]?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / ADMIN_AUDIT_PAGE_SIZE));
  const page = Math.min(Math.max(1, requestedPage), totalPages);
  const offset = (page - 1) * ADMIN_AUDIT_PAGE_SIZE;

  const limitParamIndex = params.length + 1;
  const offsetParamIndex = params.length + 2;
  const rowsResult = await pool.query<{
    id: string;
    action: ActivityFilterAction;
    target_type: string;
    target_id: string | null;
    summary: string;
    created_at: Date;
    actor_email: string;
    actor_display_name: string | null;
  }>(
    `SELECT * FROM (${unionSql}) combined
     ${whereClause}
     ORDER BY combined.created_at DESC
     LIMIT $${limitParamIndex} OFFSET $${offsetParamIndex}`,
    [...params, ADMIN_AUDIT_PAGE_SIZE, offset],
  );

  const items: AdminActivityItem[] = rowsResult.rows.map((row) => ({
    id: row.id,
    action: row.action,
    targetType: row.target_type,
    targetId: row.target_id,
    summary: row.summary,
    createdAt: new Date(row.created_at),
    actorEmail: row.actor_email,
    actorDisplayName: row.actor_display_name,
  }));

  return { items, page, totalPages, total };
}
