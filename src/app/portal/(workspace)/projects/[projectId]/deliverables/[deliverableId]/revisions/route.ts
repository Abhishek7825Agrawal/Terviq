import { formatZodFieldErrors } from "@/lib/admin/client-project-validation";
import { revisionCreateSchema } from "@/lib/admin/delivery-validation";
import {
  getPortalDeliverableRevisions,
  submitPortalRevisionRequest,
} from "@/lib/portal/delivery";
import { guardPortalMutation, portalJson } from "@/lib/portal/mutation-guard";
import { PortalUnauthorizedError, requirePortalClient } from "@/lib/portal/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ projectId: string; deliverableId: string }> },
) {
  let client;
  try {
    client = await requirePortalClient();
  } catch (error) {
    if (error instanceof PortalUnauthorizedError) {
      return portalJson({ ok: false, error: "Authentication required." }, 401);
    }
    return portalJson({ ok: false, error: "Unable to load revision requests." }, 503);
  }

  const { projectId, deliverableId } = await context.params;
  const normalizedProjectId = projectId?.trim();
  const normalizedDeliverableId = deliverableId?.trim();
  if (!normalizedProjectId || normalizedProjectId.length > 80 || !normalizedDeliverableId || normalizedDeliverableId.length > 80) {
    return portalJson({ ok: false, error: "Deliverable not found." }, 404);
  }

  try {
    const revisions = await getPortalDeliverableRevisions(
      normalizedProjectId,
      normalizedDeliverableId,
      client.clientId,
    );
    if (!revisions) return portalJson({ ok: false, error: "Deliverable not found." }, 404);
    return portalJson({ ok: true, revisions }, 200);
  } catch {
    return portalJson({ ok: false, error: "Unable to load revision requests." }, 503);
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ projectId: string; deliverableId: string }> },
) {
  const guard = await guardPortalMutation(request, {
    requireJson: true,
    maxBytes: 16_384,
    unavailableMessage: "Unable to submit revision request.",
  });
  if (!guard.ok) return guard.response;

  const parsed = revisionCreateSchema.safeParse(guard.body);
  if (!parsed.success) {
    return portalJson(
      {
        ok: false,
        error: "Please check the revision description.",
        fieldErrors: formatZodFieldErrors(parsed.error),
      },
      400,
    );
  }

  const { projectId, deliverableId } = await context.params;
  const normalizedProjectId = projectId?.trim();
  const normalizedDeliverableId = deliverableId?.trim();
  if (!normalizedProjectId || normalizedProjectId.length > 80 || !normalizedDeliverableId || normalizedDeliverableId.length > 80) {
    return portalJson({ ok: false, error: "Deliverable not found." }, 404);
  }

  try {
    const result = await submitPortalRevisionRequest(
      normalizedProjectId,
      normalizedDeliverableId,
      guard.client.clientUserId,
      parsed.data.description,
    );
    switch (result.kind) {
      case "unauthorized":
        return portalJson({ ok: false, error: "Authentication required." }, 401);
      case "not_found":
        return portalJson({ ok: false, error: "Deliverable not found." }, 404);
      case "already_approved":
        return portalJson({ ok: false, error: "Approved deliverables cannot receive new revision requests." }, 409);
      case "active_revision_exists":
        return portalJson({ ok: false, error: "An active revision request is already open for this deliverable." }, 409);
      case "created":
        return portalJson({ ok: true, revision: result.revision }, 201);
    }
  } catch {
    return portalJson({ ok: false, error: "Unable to submit revision request." }, 503);
  }
}
