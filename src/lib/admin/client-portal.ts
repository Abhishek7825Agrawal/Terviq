import "server-only";
import { recordAdminAuditEvent } from "@/lib/admin/audit";
import { isUniqueViolation } from "@/lib/admin/client-project-validation";
import { hashAdminPassword } from "@/lib/admin/password";
import { revokeAllClientSessions } from "@/lib/portal/session";
import type {
  AdminProvisionPortalInput,
  AdminUpdatePortalAccessInput,
} from "@/lib/portal/validation";
import { getDatabase } from "@/prisma/db";

export type AdminClientPortalSummary = {
  id: string;
  email: string;
  displayName: string | null;
  isActive: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

export type ProvisionPortalResult =
  | { kind: "client_not_found" }
  | { kind: "already_exists" }
  | { kind: "email_in_use" }
  | { kind: "created"; portalUser: AdminClientPortalSummary };

export async function provisionClientPortalAccess(
  clientId: string,
  adminId: string,
  input: AdminProvisionPortalInput,
): Promise<ProvisionPortalResult> {
  const passwordHash = await hashAdminPassword(input.initialPassword);

  return getDatabase().transaction(async (tx) => {
    const client = await tx.orm.public.Client
      .where({ id: clientId })
      .forUpdate()
      .select("id", "clientNumber")
      .first();
    if (!client) return { kind: "client_not_found" };

    const existingForClient = await tx.orm.public.ClientUser
      .where({ clientId: client.id })
      .select("id")
      .first();
    if (existingForClient) return { kind: "already_exists" };

    const existingEmail = await tx.orm.public.ClientUser
      .where({ email: input.email })
      .select("id")
      .first();
    if (existingEmail) return { kind: "email_in_use" };

    let created;
    try {
      created = await tx.orm.public.ClientUser.create({
        clientId: client.id,
        email: input.email,
        displayName: input.displayName,
        passwordHash,
        isActive: input.isActive,
        createdByAdminUserId: adminId,
      });
    } catch (error) {
      if (isUniqueViolation(error)) {
        const dupEmail = await tx.orm.public.ClientUser.where({ email: input.email }).select("id").first();
        return dupEmail ? { kind: "email_in_use" } : { kind: "already_exists" };
      }
      throw error;
    }

    await recordAdminAuditEvent(
      {
        adminUserId: adminId,
        action: "CLIENT_PORTAL_ACCESS_PROVISIONED",
        targetType: "CLIENT",
        targetId: client.id,
        summary: `Provisioned portal access for client ${client.clientNumber} (${input.email}).`,
      },
      tx,
    );

    return {
      kind: "created",
      portalUser: {
        id: created.id,
        email: created.email,
        displayName: created.displayName,
        isActive: created.isActive,
        lastLoginAt: created.lastLoginAt,
        createdAt: created.createdAt,
        updatedAt: created.updatedAt,
      },
    };
  });
}

export type UpdatePortalResult =
  | { kind: "not_found" }
  | { kind: "email_in_use" }
  | { kind: "updated"; portalUser: AdminClientPortalSummary; sessionsRevoked: boolean };

export async function updateClientPortalAccess(
  clientId: string,
  adminId: string,
  input: AdminUpdatePortalAccessInput,
): Promise<UpdatePortalResult> {
  const newHash = input.newPassword ? await hashAdminPassword(input.newPassword) : null;

  return getDatabase().transaction(async (tx) => {
    const client = await tx.orm.public.Client
      .where({ id: clientId })
      .select("id", "clientNumber")
      .first();
    if (!client) return { kind: "not_found" };

    const existing = await tx.orm.public.ClientUser
      .where({ clientId: client.id })
      .forUpdate()
      .select("id", "email", "displayName", "isActive")
      .first();
    if (!existing) return { kind: "not_found" };

    if (input.email !== existing.email) {
      const emailOwner = await tx.orm.public.ClientUser
        .where({ email: input.email })
        .select("id")
        .first();
      if (emailOwner && emailOwner.id !== existing.id) {
        return { kind: "email_in_use" };
      }
    }

    const updated = await tx.orm.public.ClientUser
      .where({ id: existing.id })
      .updateFirst({
        email: input.email,
        displayName: input.displayName,
        isActive: input.isActive,
        ...(newHash ? { passwordHash: newHash } : {}),
      });

    const shouldRevoke = !input.isActive || Boolean(newHash) || input.email !== existing.email;
    if (shouldRevoke) {
      await revokeAllClientSessions(existing.id, tx);
    }

    const changes: string[] = [];
    if (input.email !== existing.email) changes.push("email");
    if (input.displayName !== existing.displayName) changes.push("display name");
    if (input.isActive !== existing.isActive) changes.push(input.isActive ? "activated" : "deactivated");
    if (newHash) changes.push("password reset");

    await recordAdminAuditEvent(
      {
        adminUserId: adminId,
        action: "CLIENT_PORTAL_ACCESS_UPDATED",
        targetType: "CLIENT",
        targetId: client.id,
        summary: `Updated portal access for client ${client.clientNumber}${changes.length > 0 ? ` (${changes.join(", ")})` : ""}.`,
      },
      tx,
    );

    return {
      kind: "updated",
      sessionsRevoked: shouldRevoke,
      portalUser: {
        id: updated?.id ?? existing.id,
        email: updated?.email ?? input.email,
        displayName: updated?.displayName ?? input.displayName,
        isActive: updated?.isActive ?? input.isActive,
        lastLoginAt: updated?.lastLoginAt ?? null,
        createdAt: updated?.createdAt ?? new Date(),
        updatedAt: updated?.updatedAt ?? new Date(),
      },
    };
  });
}
