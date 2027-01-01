import "server-only";
import { redirect } from "next/navigation";
import { recordAdminAuditEvent } from "@/lib/admin/audit";
import { isUniqueViolation } from "@/lib/admin/client-project-validation";
import { hashAdminPassword, verifyAdminPassword } from "@/lib/admin/password";
import {
  AdminUnauthorizedError,
  createAdminSession,
  requireAdmin,
  revokeAllAdminSessions,
} from "@/lib/admin/session";
import type { ValidatedBusinessProfileInput } from "@/lib/admin/settings-validation";
import { getDatabase } from "@/prisma/db";

const SINGLETON_KEY = "DEFAULT";

async function requireAdminPageAccess() {
  try {
    return await requireAdmin();
  } catch (error) {
    if (error instanceof AdminUnauthorizedError) redirect("/admin/login");
    throw error;
  }
}

export async function getAdminAccountProfile() {
  const identity = await requireAdminPageAccess();
  const profile = await getDatabase().orm.public.AdminUser
    .where({ id: identity.id })
    .select("id", "email", "displayName", "isActive", "createdAt", "updatedAt")
    .first();

  if (!profile) redirect("/admin/login");
  return profile;
}

export async function updateAdminDisplayName(adminId: string, displayName: string | null) {
  return getDatabase().transaction(async (tx) => {
    const existing = await tx.orm.public.AdminUser
      .where({ id: adminId })
      .select("id", "email", "displayName")
      .first();
    if (!existing) return null;

    const updated = await tx.orm.public.AdminUser
      .where({ id: adminId })
      .updateFirst({ displayName });

    await recordAdminAuditEvent(
      {
        adminUserId: adminId,
        action: "ADMIN_PROFILE_UPDATED",
        targetType: "ADMIN_USER",
        targetId: adminId,
        summary: displayName
          ? `Updated admin display name to "${displayName}".`
          : "Cleared admin display name.",
      },
      tx,
    );

    return {
      id: updated?.id ?? existing.id,
      email: updated?.email ?? existing.email,
      displayName: updated?.displayName ?? displayName,
    };
  });
}

export type ChangePasswordResult =
  | { ok: true; session: { token: string; expiresAt: Date } }
  | { ok: false; reason: "not_found" | "invalid_current_password" };

export async function changeAdminPassword(
  adminId: string,
  currentPassword: string,
  newPassword: string,
): Promise<ChangePasswordResult> {
  const newHash = await hashAdminPassword(newPassword);

  return getDatabase().transaction(async (tx) => {
    const admin = await tx.orm.public.AdminUser
      .where({ id: adminId })
      .forUpdate()
      .select("id", "passwordHash", "isActive")
      .first();

    if (!admin || !admin.isActive) {
      return { ok: false, reason: "not_found" };
    }

    const valid = await verifyAdminPassword(admin.passwordHash, currentPassword);
    if (!valid) {
      return { ok: false, reason: "invalid_current_password" };
    }

    await tx.orm.public.AdminUser.where({ id: admin.id }).updateFirst({
      passwordHash: newHash,
    });

    await revokeAllAdminSessions(admin.id, tx);
    const session = await createAdminSession(admin.id, tx);

    await recordAdminAuditEvent(
      {
        adminUserId: admin.id,
        action: "ADMIN_PASSWORD_CHANGED",
        targetType: "ADMIN_USER",
        targetId: admin.id,
        summary: "Changed admin account password and rotated active session.",
      },
      tx,
    );

    return { ok: true, session };
  });
}

export async function getBusinessProfile() {
  await requireAdminPageAccess();
  return getDatabase().orm.public.BusinessProfile
    .where({ singletonKey: SINGLETON_KEY })
    .select(
      "id",
      "singletonKey",
      "businessName",
      "tagline",
      "contactEmail",
      "contactPhone",
      "website",
      "address",
      "description",
      "createdAt",
      "updatedAt",
    )
    .include("updatedByAdmin", (admin) => admin.select("email", "displayName"))
    .first();
}

export async function upsertBusinessProfile(adminId: string, input: ValidatedBusinessProfileInput) {
  return getDatabase().transaction(async (tx) => {
    const existing = await tx.orm.public.BusinessProfile
      .where({ singletonKey: SINGLETON_KEY })
      .select("id")
      .first();

    const data = {
      businessName: input.businessName,
      tagline: input.tagline,
      contactEmail: input.contactEmail,
      contactPhone: input.contactPhone,
      website: input.website,
      address: input.address,
      description: input.description,
      updatedByAdminUserId: adminId,
    };

    let saved;
    if (existing) {
      saved = await tx.orm.public.BusinessProfile
        .where({ singletonKey: SINGLETON_KEY })
        .updateFirst(data);
    } else {
      try {
        saved = await tx.orm.public.BusinessProfile.create({
          singletonKey: SINGLETON_KEY,
          ...data,
        });
      } catch (error) {
        if (!isUniqueViolation(error)) throw error;
        saved = await tx.orm.public.BusinessProfile
          .where({ singletonKey: SINGLETON_KEY })
          .updateFirst(data);
      }
    }

    await recordAdminAuditEvent(
      {
        adminUserId: adminId,
        action: "BUSINESS_PROFILE_UPDATED",
        targetType: "BUSINESS_PROFILE",
        targetId: saved?.id ?? existing?.id ?? SINGLETON_KEY,
        summary: `Updated business profile for "${input.businessName}".`,
      },
      tx,
    );

    return saved;
  });
}
