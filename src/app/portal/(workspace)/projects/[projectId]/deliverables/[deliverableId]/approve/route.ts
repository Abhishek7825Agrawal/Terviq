import { approvePortalDeliverable } from "@/lib/portal/delivery";
import { guardPortalMutation, portalJson } from "@/lib/portal/mutation-guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  context: { params: Promise<{ projectId: string; deliverableId: string }> },
) {
  const guard = await guardPortalMutation(request, {
    requireJson: false,
    unavailableMessage: "Unable to approve deliverable.",
  });
  if (!guard.ok) return guard.response;

  const { projectId, deliverableId } = await context.params;
  const normalizedProjectId = projectId?.trim();
  const normalizedDeliverableId = deliverableId?.trim();
  if (!normalizedProjectId || normalizedProjectId.length > 80 || !normalizedDeliverableId || normalizedDeliverableId.length > 80) {
    return portalJson({ ok: false, error: "Deliverable not found." }, 404);
  }

  try {
    const result = await approvePortalDeliverable(
      normalizedProjectId,
      normalizedDeliverableId,
      guard.client.clientUserId,
    );
    switch (result.kind) {
      case "unauthorized":
        return portalJson({ ok: false, error: "Authentication required." }, 401);
      case "not_found":
        return portalJson({ ok: false, error: "Deliverable not found." }, 404);
      case "already_approved":
        return portalJson({ ok: false, error: "This deliverable has already been approved." }, 409);
      case "approved":
        return portalJson({ ok: true, deliverable: result.deliverable }, 200);
    }
  } catch {
    return portalJson({ ok: false, error: "Unable to approve deliverable." }, 503);
  }
}
