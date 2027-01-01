import { formatZodFieldErrors } from "@/lib/admin/client-project-validation";
import { adminJson, guardAdminMutation } from "@/lib/admin/mutation-guard";
import { ADMIN_SESSION_COOKIE, ADMIN_SESSION_TTL_SECONDS } from "@/lib/admin/session";
import { changeAdminPassword } from "@/lib/admin/settings";
import { adminPasswordChangeSchema } from "@/lib/admin/settings-validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const guard = await guardAdminMutation(request, {
    requireJson: true,
    maxBytes: 4_096,
    unavailableMessage: "Unable to update password.",
  });
  if (!guard.ok) return guard.response;

  const parsed = adminPasswordChangeSchema.safeParse(guard.body);
  if (!parsed.success) {
    return adminJson(
      {
        ok: false,
        error: "Please check the highlighted password fields.",
        fieldErrors: formatZodFieldErrors(parsed.error),
      },
      400,
    );
  }

  try {
    const result = await changeAdminPassword(
      guard.admin.id,
      parsed.data.currentPassword,
      parsed.data.newPassword,
    );

    if (!result.ok) {
      if (result.reason === "invalid_current_password") {
        return adminJson(
          {
            ok: false,
            error: "Current password is incorrect.",
            fieldErrors: { currentPassword: "Current password is incorrect." },
          },
          403,
        );
      }
      return adminJson({ ok: false, error: "Admin account not found." }, 404);
    }

    const response = adminJson({ ok: true }, 200);
    response.cookies.set(ADMIN_SESSION_COOKIE, result.session.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/admin",
      expires: result.session.expiresAt,
      maxAge: ADMIN_SESSION_TTL_SECONDS,
    });
    return response;
  } catch {
    return adminJson({ ok: false, error: "Unable to update password." }, 503);
  }
}
