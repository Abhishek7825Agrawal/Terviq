import { formatZodFieldErrors } from "@/lib/admin/client-project-validation";
import { updateRevisionRequest } from "@/lib/admin/delivery";
import { revisionAdminUpdateSchema } from "@/lib/admin/delivery-validation";
import { adminJson, guardAdminMutation } from "@/lib/admin/mutation-guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ projectId: string; revisionId: string }> },
) {
  const guard = await guardAdminMutation(request, {
    requireJson: true,
    maxBytes: 16_384,
    unavailableMessage: "Unable to update revision request.",
  });
  if (!guard.ok) return guard.response;

  const parsed = revisionAdminUpdateSchema.safeParse(guard.body);
  if (!parsed.success) {
    return adminJson(
      {
        ok: false,
        error: "Please check the highlighted revision fields.",
        fieldErrors: formatZodFieldErrors(parsed.error),
      },
      400,
    );
  }

  const { projectId, revisionId } = await context.params;
  const normalizedProjectId = projectId?.trim();
  const normalizedRevisionId = revisionId?.trim();
  if (!normalizedProjectId || normalizedProjectId.length > 80 || !normalizedRevisionId || normalizedRevisionId.length > 80) {
    return adminJson({ ok: false, error: "Revision request not found." }, 404);
  }

  try {
    const result = await updateRevisionRequest(
      normalizedProjectId,
      normalizedRevisionId,
      guard.admin.id,
      parsed.data,
    );
    if (result.kind === "not_found") {
      return adminJson({ ok: false, error: "Revision request not found." }, 404);
    }
    return adminJson({ ok: true, revision: result.revision }, 200);
  } catch {
    return adminJson({ ok: false, error: "Unable to update revision request." }, 503);
  }
}
