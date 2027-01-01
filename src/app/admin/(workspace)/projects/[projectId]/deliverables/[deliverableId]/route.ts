import { formatZodFieldErrors } from "@/lib/admin/client-project-validation";
import { getAdminDeliverableDetail, updateProjectDeliverable } from "@/lib/admin/delivery";
import { deliverableUpdateSchema } from "@/lib/admin/delivery-validation";
import { adminJson, guardAdminMutation } from "@/lib/admin/mutation-guard";
import { AdminUnauthorizedError, requireAdmin } from "@/lib/admin/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ projectId: string; deliverableId: string }> },
) {
  try {
    await requireAdmin();
  } catch (error) {
    if (error instanceof AdminUnauthorizedError) {
      return adminJson({ ok: false, error: "Authentication required." }, 401);
    }
    return adminJson({ ok: false, error: "Unable to load deliverable." }, 503);
  }

  const { projectId, deliverableId } = await context.params;
  const normalizedProjectId = projectId?.trim();
  const normalizedDeliverableId = deliverableId?.trim();
  if (!normalizedProjectId || normalizedProjectId.length > 80 || !normalizedDeliverableId || normalizedDeliverableId.length > 80) {
    return adminJson({ ok: false, error: "Deliverable not found." }, 404);
  }

  try {
    const detail = await getAdminDeliverableDetail(normalizedProjectId, normalizedDeliverableId);
    if (!detail) return adminJson({ ok: false, error: "Deliverable not found." }, 404);
    return adminJson({ ok: true, ...detail }, 200);
  } catch {
    return adminJson({ ok: false, error: "Unable to load deliverable." }, 503);
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ projectId: string; deliverableId: string }> },
) {
  const guard = await guardAdminMutation(request, {
    requireJson: true,
    maxBytes: 16_384,
    unavailableMessage: "Unable to update deliverable.",
  });
  if (!guard.ok) return guard.response;

  const parsed = deliverableUpdateSchema.safeParse(guard.body);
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

  const { projectId, deliverableId } = await context.params;
  const normalizedProjectId = projectId?.trim();
  const normalizedDeliverableId = deliverableId?.trim();
  if (!normalizedProjectId || normalizedProjectId.length > 80 || !normalizedDeliverableId || normalizedDeliverableId.length > 80) {
    return adminJson({ ok: false, error: "Deliverable not found." }, 404);
  }

  try {
    const result = await updateProjectDeliverable(
      normalizedProjectId,
      normalizedDeliverableId,
      guard.admin.id,
      parsed.data,
    );
    switch (result.kind) {
      case "not_found":
        return adminJson({ ok: false, error: "Deliverable not found." }, 404);
      case "invalid_milestone":
        return adminJson(
          {
            ok: false,
            error: "Selected milestone does not belong to this project.",
            fieldErrors: { milestoneId: "Select a milestone belonging to this project." },
          },
          400,
        );
      case "updated":
        return adminJson({ ok: true, deliverable: result.deliverable }, 200);
    }
  } catch {
    return adminJson({ ok: false, error: "Unable to update deliverable." }, 503);
  }
}
