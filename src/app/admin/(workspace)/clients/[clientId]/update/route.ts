import { recordAdminAuditEvent } from "@/lib/admin/audit";
import { clientFieldsSchema, formatZodFieldErrors } from "@/lib/admin/client-project-validation";
import { adminJson, guardAdminMutation } from "@/lib/admin/mutation-guard";
import { getDatabase } from "@/prisma/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ clientId: string }> },
) {
  const guard = await guardAdminMutation(request, {
    requireJson: true,
    maxBytes: 16_384,
    unavailableMessage: "Unable to update client details.",
  });
  if (!guard.ok) return guard.response;

  const parsed = clientFieldsSchema.safeParse(guard.body);
  if (!parsed.success) {
    return adminJson(
      {
        ok: false,
        error: "Please check the highlighted client fields.",
        fieldErrors: formatZodFieldErrors(parsed.error),
      },
      400,
    );
  }

  const { clientId } = await context.params;
  const normalizedId = clientId?.trim();
  if (!normalizedId || normalizedId.length > 80) {
    return adminJson({ ok: false, error: "Client not found." }, 404);
  }

  try {
    const updated = await getDatabase().transaction(async (tx) => {
      const existing = await tx.orm.public.Client.where({ id: normalizedId }).select("id", "clientNumber").first();
      if (!existing) return null;

      const row = await tx.orm.public.Client
        .where({ id: existing.id })
        .updateFirst({
          name: parsed.data.name,
          primaryContactName: parsed.data.primaryContactName,
          email: parsed.data.email,
          phone: parsed.data.phone,
          website: parsed.data.website,
        });

      await recordAdminAuditEvent(
        {
          adminUserId: guard.admin.id,
          action: "CLIENT_UPDATED",
          targetType: "CLIENT",
          targetId: existing.id,
          summary: `Updated client ${existing.clientNumber} (${parsed.data.name}).`,
        },
        tx,
      );

      return row;
    });

    if (!updated) {
      return adminJson({ ok: false, error: "Client not found." }, 404);
    }
    return adminJson({ ok: true, client: updated }, 200);
  } catch {
    return adminJson({ ok: false, error: "Unable to update client details." }, 503);
  }
}
