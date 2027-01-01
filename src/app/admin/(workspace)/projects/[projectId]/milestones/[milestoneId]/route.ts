import { formatZodFieldErrors } from "@/lib/admin/client-project-validation";
import { updateProjectMilestone } from "@/lib/admin/delivery";
import { milestoneUpdateSchema } from "@/lib/admin/delivery-validation";
import { adminJson, guardAdminMutation } from "@/lib/admin/mutation-guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ projectId: string; milestoneId: string }> },
) {
  const guard = await guardAdminMutation(request, {
    requireJson: true,
    maxBytes: 16_384,
    unavailableMessage: "Unable to update milestone.",
  });
  if (!guard.ok) return guard.response;

  const parsed = milestoneUpdateSchema.safeParse(guard.body);
  if (!parsed.success) {
    return adminJson(
      {
        ok: false,
        error: "Please check the highlighted milestone fields.",
        fieldErrors: formatZodFieldErrors(parsed.error),
      },
      400,
    );
  }

  const { projectId, milestoneId } = await context.params;
  const normalizedProjectId = projectId?.trim();
  const normalizedMilestoneId = milestoneId?.trim();
  if (!normalizedProjectId || normalizedProjectId.length > 80 || !normalizedMilestoneId || normalizedMilestoneId.length > 80) {
    return adminJson({ ok: false, error: "Milestone not found." }, 404);
  }

  try {
    const result = await updateProjectMilestone(
      normalizedProjectId,
      normalizedMilestoneId,
      guard.admin.id,
      parsed.data,
    );
    if (result.kind === "not_found") {
      return adminJson({ ok: false, error: "Milestone not found." }, 404);
    }
    return adminJson({ ok: true, milestone: result.milestone }, 200);
  } catch {
    return adminJson({ ok: false, error: "Unable to update milestone." }, 503);
  }
}
