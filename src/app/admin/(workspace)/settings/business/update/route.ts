import { formatZodFieldErrors } from "@/lib/admin/client-project-validation";
import { adminJson, guardAdminMutation } from "@/lib/admin/mutation-guard";
import { upsertBusinessProfile } from "@/lib/admin/settings";
import { businessProfileUpdateSchema } from "@/lib/admin/settings-validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(request: Request) {
  const guard = await guardAdminMutation(request, {
    requireJson: true,
    maxBytes: 16_384,
    unavailableMessage: "Unable to update business profile.",
  });
  if (!guard.ok) return guard.response;

  const parsed = businessProfileUpdateSchema.safeParse(guard.body);
  if (!parsed.success) {
    return adminJson(
      {
        ok: false,
        error: "Please check the highlighted business profile fields.",
        fieldErrors: formatZodFieldErrors(parsed.error),
      },
      400,
    );
  }

  try {
    const profile = await upsertBusinessProfile(guard.admin.id, parsed.data);
    return adminJson({ ok: true, profile }, 200);
  } catch {
    return adminJson({ ok: false, error: "Unable to update business profile." }, 503);
  }
}
