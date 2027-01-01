import "server-only";
import { getDatabase } from "@/prisma/db";
import type { Contract } from "@/prisma/contract.d.js";

export type PortalAuditAction =
  Contract["domain"]["namespaces"]["public"]["enum"]["PortalAuditAction"]["members"][number]["name"];

type DatabaseClient = ReturnType<typeof getDatabase>;
type DatabaseExecutor = Pick<DatabaseClient, "orm">;

export async function recordClientAuditEvent(
  input: {
    clientUserId: string;
    action: PortalAuditAction;
    targetType: string;
    targetId?: string | null;
    summary: string;
  },
  executor: DatabaseExecutor = getDatabase(),
) {
  const clientUser = await executor.orm.public.ClientUser
    .where({ id: input.clientUserId })
    .select("id", "clientId")
    .first();

  if (!clientUser) {
    throw new Error("CLIENT_USER_NOT_FOUND");
  }

  await executor.orm.public.ClientAuditLog.create({
    clientUserId: clientUser.id,
    clientId: clientUser.clientId,
    action: input.action,
    targetType: input.targetType.trim().slice(0, 60),
    targetId: input.targetId?.trim().slice(0, 80) || null,
    summary: input.summary.trim().slice(0, 240),
  });
}
