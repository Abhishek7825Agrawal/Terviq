import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { getDatabase } from "@/prisma/db";

export const ADMIN_SESSION_COOKIE = "terviq-admin-session";
export const ADMIN_SESSION_TTL_SECONDS = 8 * 60 * 60;

export type AdminIdentity = { id: string; email: string; displayName: string | null };

type DatabaseClient = ReturnType<typeof getDatabase>;
type DatabaseExecutor = Pick<DatabaseClient, "orm">;

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

export function createOpaqueSessionToken() {
  return randomBytes(32).toString("base64url");
}

export function hashSessionToken(token: string) {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

export async function createAdminSession(adminUserId: string, executor: DatabaseExecutor = getDatabase()) {
  const token = createOpaqueSessionToken();
  const expiresAt = new Date(Date.now() + ADMIN_SESSION_TTL_SECONDS * 1000);

  await executor.orm.public.AdminSession.create({
    adminUserId,
    tokenHash: hashSessionToken(token),
    expiresAt,
  });

  return { token, expiresAt };
}

export async function revokeAllAdminSessions(adminUserId: string, executor: DatabaseExecutor = getDatabase()) {
  await executor.orm.public.AdminSession
    .where({ adminUserId, revokedAt: null })
    .updateAll({ revokedAt: new Date() });
}

export async function revokeAdminSession(token: string) {
  if (!TOKEN_PATTERN.test(token)) return;

  await getDatabase().orm.public.AdminSession
    .where({ tokenHash: hashSessionToken(token), revokedAt: null })
    .updateFirst({ revokedAt: new Date() });
}

export async function getAdminForSessionToken(token: string | undefined, now = new Date()): Promise<AdminIdentity | null> {
  if (!token || !TOKEN_PATTERN.test(token)) return null;

  const database = getDatabase();
  const session = await database.orm.public.AdminSession
    .where({ tokenHash: hashSessionToken(token) })
    .select("adminUserId", "expiresAt", "revokedAt")
    .first();

  if (!session || session.revokedAt || session.expiresAt <= now) return null;

  const admin = await database.orm.public.AdminUser
    .where({ id: session.adminUserId })
    .select("id", "email", "displayName", "isActive")
    .first();

  if (!admin?.isActive) return null;
  return { id: admin.id, email: admin.email, displayName: admin.displayName };
}

export async function getCurrentAdmin(): Promise<AdminIdentity | null> {
  const cookieStore = await cookies();
  return getAdminForSessionToken(cookieStore.get(ADMIN_SESSION_COOKIE)?.value);
}

export class AdminUnauthorizedError extends Error {
  constructor() {
    super("ADMIN_UNAUTHORIZED");
    this.name = "AdminUnauthorizedError";
  }
}

export async function requireAdmin(): Promise<AdminIdentity> {
  const admin = await getCurrentAdmin();
  if (!admin) throw new AdminUnauthorizedError();
  return admin;
}
