import { recordAdminAuditEvent } from "@/lib/admin/audit";
import { formatZodFieldErrors, projectUpdateSchema } from "@/lib/admin/client-project-validation";
import { adminJson, guardAdminMutation } from "@/lib/admin/mutation-guard";
import { getDatabase } from "@/prisma/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ projectId: string }> },
) {
  const guard = await guardAdminMutation(request, {
    requireJson: true,
    maxBytes: 16_384,
    unavailableMessage: "Unable to update project.",
  });
  if (!guard.ok) return guard.response;

  const parsed = projectUpdateSchema.safeParse(guard.body);
  if (!parsed.success) {
    return adminJson(
      {
        ok: false,
        error: "Please check the highlighted project fields.",
        fieldErrors: formatZodFieldErrors(parsed.error),
      },
      400,
    );
  }

  const { projectId } = await context.params;
  const normalizedProjectId = projectId?.trim();
  if (!normalizedProjectId || normalizedProjectId.length > 80) {
    return adminJson({ ok: false, error: "Project not found." }, 404);
  }

  try {
    const updated = await getDatabase().transaction(async (tx) => {
      const existing = await tx.orm.public.Project.where({ id: normalizedProjectId }).select("id", "projectNumber").first();
      if (!existing) return null;

      const row = await tx.orm.public.Project
        .where({ id: existing.id })
        .updateFirst({
          title: parsed.data.title,
          description: parsed.data.description,
          budgetAmount: parsed.data.budgetAmount,
          currencyCode: parsed.data.currencyCode,
          startDate: parsed.data.startDate,
          targetDate: parsed.data.targetDate,
          status: parsed.data.status,
          progress: parsed.data.progress,
        });

      await recordAdminAuditEvent(
        {
          adminUserId: guard.admin.id,
          action: "PROJECT_UPDATED",
          targetType: "PROJECT",
          targetId: existing.id,
          summary: `Updated project ${existing.projectNumber} (${parsed.data.status}, ${parsed.data.progress}%).`,
        },
        tx,
      );

      return row;
    });

    if (!updated) {
      return adminJson({ ok: false, error: "Project not found." }, 404);
    }
    return adminJson({ ok: true, project: updated }, 200);
  } catch {
    return adminJson({ ok: false, error: "Unable to update project." }, 503);
  }
}
