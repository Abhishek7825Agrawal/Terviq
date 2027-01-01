import { formatZodFieldErrors } from "@/lib/admin/client-project-validation";
import { createProjectDeliverable, getAdminProjectDeliverables } from "@/lib/admin/delivery";
import { deliverableCreateSchema } from "@/lib/admin/delivery-validation";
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
    return adminJson({ ok: false, error: "Unable to load deliverables." }, 503);
  }

  const { projectId } = await context.params;
  const normalizedProjectId = projectId?.trim();
  if (!normalizedProjectId || normalizedProjectId.length > 80) {
    return adminJson({ ok: false, error: "Project not found." }, 404);
  }

  try {
    const deliverables = await getAdminProjectDeliverables(normalizedProjectId);
    if (!deliverables) return adminJson({ ok: false, error: "Project not found." }, 404);
    return adminJson({ ok: true, deliverables }, 200);
  } catch {
    return adminJson({ ok: false, error: "Unable to load deliverables." }, 503);
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ projectId: string }> },
) {
  const guard = await guardAdminMutation(request, {
    requireJson: true,
    maxBytes: 16_384,
    unavailableMessage: "Unable to create deliverable.",
  });
  if (!guard.ok) return guard.response;

  const parsed = deliverableCreateSchema.safeParse(guard.body);
  if (!parsed.success) {
    return adminJson(
      {
        ok: false,
        error: "Please check the highlighted deliverable fields.",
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
    const result = await createProjectDeliverable(normalizedProjectId, guard.admin.id, parsed.data);
    switch (result.kind) {
      case "project_not_found":
        return adminJson({ ok: false, error: "Project not found." }, 404);
      case "invalid_milestone":
        return adminJson(
          {
            ok: false,
            error: "Selected milestone does not belong to this project.",
            fieldErrors: { milestoneId: "Select a milestone belonging to this project." },
          },
          400,
        );
      case "duplicate_version":
        return adminJson(
          {
            ok: false,
            error: "This deliverable version already exists for the project.",
            fieldErrors: { version: "Version number already exists for this deliverable key." },
          },
          409,
        );
      case "created":
        return adminJson({ ok: true, deliverable: result.deliverable }, 201);
    }
  } catch {
    return adminJson({ ok: false, error: "Unable to create deliverable." }, 503);
  }
}
