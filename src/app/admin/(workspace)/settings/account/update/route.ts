import { formatZodFieldErrors } from "@/lib/admin/client-project-validation";
import { adminJson, guardAdminMutation } from "@/lib/admin/mutation-guard";
import { updateAdminDisplayName } from "@/lib/admin/settings";
import { adminProfileUpdateSchema } from "@/lib/admin/settings-validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(request: Request) {
  const guard = await guardAdminMutation(request, {
    requireJson: true,
    maxBytes: 4_096,
    unavailableMessage: "Unable to update account profile.",
  });
  if (!guard.ok) return guard.response;

  const parsed = adminProfileUpdateSchema.safeParse(guard.body);
  if (!parsed.success) {
    return adminJson(
      {
        ok: false,
        error: "Please check the highlighted profile fields.",
        fieldErrors: formatZodFieldErrors(parsed.error),
      },
      400,
    );
  }

  try {
    const updated = await updateAdminDisplayName(guard.admin.id, parsed.data.displayName);
    if (!updated) {
      return adminJson({ ok: false, error: "Admin account not found." }, 404);
    }
    return adminJson({ ok: true, profile: updated }, 200);
  } catch {
    return adminJson({ ok: false, error: "Unable to update account profile." }, 503);
  }
}
