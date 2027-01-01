import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { getDatabase } from "@/prisma/db";

export const PORTAL_SESSION_COOKIE = "terviq-portal-session";
export const PORTAL_SESSION_TTL_SECONDS = 8 * 60 * 60;

export type PortalClientIdentity = {
  clientUserId: string;
  clientId: string;
  clientNumber: string;
  clientName: string;
  email: string;
  displayName: string | null;
};

type DatabaseClient = ReturnType<typeof getDatabase>;
type DatabaseExecutor = Pick<DatabaseClient, "orm">;

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

export function createOpaquePortalToken() {
  return randomBytes(32).toString("base64url");
}

export function hashPortalSessionToken(token: string) {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

export async function createClientSession(clientUserId: string, executor: DatabaseExecutor = getDatabase()) {
  const token = createOpaquePortalToken();
  const expiresAt = new Date(Date.now() + PORTAL_SESSION_TTL_SECONDS * 1000);

  await executor.orm.public.ClientSession.create({
    clientUserId,
    tokenHash: hashPortalSessionToken(token),
    expiresAt,
  });

  return { token, expiresAt };
}

export async function revokeClientSession(token: string, executor: DatabaseExecutor = getDatabase()) {
  if (!TOKEN_PATTERN.test(token)) return;

  await executor.orm.public.ClientSession
    .where({ tokenHash: hashPortalSessionToken(token), revokedAt: null })
    .updateFirst({ revokedAt: new Date() });
}

export async function revokeAllClientSessions(clientUserId: string, executor: DatabaseExecutor = getDatabase()) {
  await executor.orm.public.ClientSession
    .where({ clientUserId, revokedAt: null })
    .updateAll({ revokedAt: new Date() });
}

export async function getClientForSessionToken(
  token: string | undefined,
  now = new Date(),
): Promise<PortalClientIdentity | null> {
  if (!token || !TOKEN_PATTERN.test(token)) return null;

  const database = getDatabase();
  const session = await database.orm.public.ClientSession
    .where({ tokenHash: hashPortalSessionToken(token) })
    .select("clientUserId", "expiresAt", "revokedAt")
    .first();

  if (!session || session.revokedAt || session.expiresAt <= now) return null;

  const clientUser = await database.orm.public.ClientUser
    .where({ id: session.clientUserId })
    .select("id", "clientId", "email", "displayName", "isActive")
    .include("client", (client) => client.select("id", "clientNumber", "name"))
    .first();

  if (!clientUser?.isActive || !clientUser.client) return null;

  return {
    clientUserId: clientUser.id,
    clientId: clientUser.clientId,
    clientNumber: clientUser.client.clientNumber,
    clientName: clientUser.client.name,
    email: clientUser.email,
    displayName: clientUser.displayName,
  };
}

export async function getClientSession(): Promise<PortalClientIdentity | null> {
  const cookieStore = await cookies();
  return getClientForSessionToken(cookieStore.get(PORTAL_SESSION_COOKIE)?.value);
}

export class PortalUnauthorizedError extends Error {
  constructor() {
    super("PORTAL_UNAUTHORIZED");
    this.name = "PortalUnauthorizedError";
  }
}

export async function requirePortalClient(): Promise<PortalClientIdentity> {
  const client = await getClientSession();
  if (!client) throw new PortalUnauthorizedError();
  return client;
}
