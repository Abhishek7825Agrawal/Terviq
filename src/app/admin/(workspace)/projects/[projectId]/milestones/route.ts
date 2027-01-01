import { formatZodFieldErrors } from "@/lib/admin/client-project-validation";
import { createProjectMilestone, getAdminProjectMilestones } from "@/lib/admin/delivery";
import { milestoneCreateSchema } from "@/lib/admin/delivery-validation";
import { adminJson, guardAdminMutation } from "@/lib/admin/mutation-guard";
import { AdminUnauthorizedError, requireAdmin } from "@/lib/admin/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ projectId: string }> },
) {
  try {
    await requireAdmin();
  } catch (error) {
    if (error instanceof AdminUnauthorizedError) {
      return adminJson({ ok: false, error: "Authentication required." }, 401);
    }
    return adminJson({ ok: false, error: "Unable to load milestones." }, 503);
  }

  const { projectId } = await context.params;
  const normalizedProjectId = projectId?.trim();
  if (!normalizedProjectId || normalizedProjectId.length > 80) {
    return adminJson({ ok: false, error: "Project not found." }, 404);
  }

  try {
    const milestones = await getAdminProjectMilestones(normalizedProjectId);
    return adminJson({ ok: true, milestones }, 200);
  } catch {
    return adminJson({ ok: false, error: "Unable to load milestones." }, 503);
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ projectId: string }> },
) {
  const guard = await guardAdminMutation(request, {
    requireJson: true,
    maxBytes: 16_384,
    unavailableMessage: "Unable to create milestone.",
  });
  if (!guard.ok) return guard.response;

  const parsed = milestoneCreateSchema.safeParse(guard.body);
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

  const { projectId } = await context.params;
  const normalizedProjectId = projectId?.trim();
  if (!normalizedProjectId || normalizedProjectId.length > 80) {
    return adminJson({ ok: false, error: "Project not found." }, 404);
  }

  try {
    const result = await createProjectMilestone(normalizedProjectId, guard.admin.id, parsed.data);
    if (result.kind === "project_not_found") {
      return adminJson({ ok: false, error: "Project not found." }, 404);
    }
    return adminJson({ ok: true, milestone: result.milestone }, 201);
  } catch {
    return adminJson({ ok: false, error: "Unable to create milestone." }, 503);
  }
}
