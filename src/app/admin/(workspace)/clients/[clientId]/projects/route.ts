import { recordAdminAuditEvent } from "@/lib/admin/audit";
import {
  formatZodFieldErrors,
  isUniqueViolation,
  newProjectNumber,
  projectCreateSchema,
} from "@/lib/admin/client-project-validation";
import { adminJson, guardAdminMutation } from "@/lib/admin/mutation-guard";
import { getDatabase } from "@/prisma/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  context: { params: Promise<{ clientId: string }> },
) {
  const guard = await guardAdminMutation(request, {
    requireJson: true,
    maxBytes: 16_384,
    unavailableMessage: "Unable to create project.",
  });
  if (!guard.ok) return guard.response;

  const parsed = projectCreateSchema.safeParse(guard.body);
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

  const { clientId } = await context.params;
  const normalizedClientId = clientId?.trim();
  if (!normalizedClientId || normalizedClientId.length > 80) {
    return adminJson({ ok: false, error: "Client not found." }, 404);
  }

  try {
    const createdProject = await getDatabase().transaction(async (tx) => {
      const client = await tx.orm.public.Client.where({ id: normalizedClientId }).select("id", "clientNumber").first();
      if (!client) return "missing_client" as const;

      let created;
      for (let attempt = 0; attempt < 3; attempt += 1) {
        try {
          created = await tx.orm.public.Project.create({
            projectNumber: newProjectNumber(),
            clientId: client.id,
            title: parsed.data.title,
            description: parsed.data.description,
            budgetAmount: parsed.data.budgetAmount,
            currencyCode: parsed.data.currencyCode,
            startDate: parsed.data.startDate,
            targetDate: parsed.data.targetDate,
            status: parsed.data.status,
            progress: parsed.data.progress,
            createdByAdminUserId: guard.admin.id,
          });
          break;
        } catch (error) {
          if (!isUniqueViolation(error) || attempt === 2) throw error;
        }
      }

      if (!created) return null;

      await recordAdminAuditEvent(
        {
          adminUserId: guard.admin.id,
          action: "PROJECT_CREATED",
          targetType: "PROJECT",
          targetId: created.id,
          summary: `Created project ${created.projectNumber} for client ${client.clientNumber}.`,
        },
        tx,
      );

      return created;
    });

    if (createdProject === "missing_client") {
      return adminJson({ ok: false, error: "Client not found." }, 404);
    }
    if (!createdProject) {
      return adminJson({ ok: false, error: "Unable to create project." }, 503);
    }

    return adminJson({ ok: true, project: createdProject }, 201);
  } catch {
    return adminJson({ ok: false, error: "Unable to create project." }, 503);
  }
}
