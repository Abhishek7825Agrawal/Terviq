import { formatZodFieldErrors } from "@/lib/admin/client-project-validation";
import { updatePortalProfile } from "@/lib/portal/data";
import { guardPortalMutation, portalJson } from "@/lib/portal/mutation-guard";
import { portalProfileUpdateSchema } from "@/lib/portal/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(request: Request) {
  const guard = await guardPortalMutation(request, {
    requireJson: true,
    maxBytes: 8_192,
    unavailableMessage: "Unable to update profile.",
  });
  if (!guard.ok) return guard.response;

  const parsed = portalProfileUpdateSchema.safeParse(guard.body);
  if (!parsed.success) {
    return portalJson(
      {
        ok: false,
        error: "Please check the highlighted profile fields.",
        fieldErrors: formatZodFieldErrors(parsed.error),
      },
      400,
    );
  }

  try {
    const updated = await updatePortalProfile(guard.client.clientUserId, parsed.data);
    if (!updated) {
      return portalJson({ ok: false, error: "Client account not found." }, 404);
    }
    return portalJson({ ok: true, profile: updated }, 200);
  } catch {
    return portalJson({ ok: false, error: "Unable to update profile." }, 503);
  }
}
