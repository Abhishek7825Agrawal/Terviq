import { formatZodFieldErrors } from "@/lib/admin/client-project-validation";
import { changePortalPassword } from "@/lib/portal/data";
import { guardPortalMutation, portalJson } from "@/lib/portal/mutation-guard";
import { PORTAL_SESSION_COOKIE, PORTAL_SESSION_TTL_SECONDS } from "@/lib/portal/session";
import { portalPasswordChangeSchema } from "@/lib/portal/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const guard = await guardPortalMutation(request, {
    requireJson: true,
    maxBytes: 4_096,
    unavailableMessage: "Unable to update password.",
  });
  if (!guard.ok) return guard.response;

  const parsed = portalPasswordChangeSchema.safeParse(guard.body);
  if (!parsed.success) {
    return portalJson(
      {
        ok: false,
        error: "Please check the highlighted password fields.",
        fieldErrors: formatZodFieldErrors(parsed.error),
      },
      400,
    );
  }

  try {
    const result = await changePortalPassword(
      guard.client.clientUserId,
      parsed.data.currentPassword,
      parsed.data.newPassword,
    );

    if (!result.ok) {
      if (result.reason === "invalid_current_password") {
        return portalJson(
          {
            ok: false,
            error: "Current password is incorrect.",
            fieldErrors: { currentPassword: "Current password is incorrect." },
          },
          403,
        );
      }
      return portalJson({ ok: false, error: "Client account not found." }, 404);
    }

    const response = portalJson({ ok: true }, 200);
    response.cookies.set(PORTAL_SESSION_COOKIE, result.session.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/portal",
      expires: result.session.expiresAt,
      maxAge: PORTAL_SESSION_TTL_SECONDS,
    });
    return response;
  } catch {
    return portalJson({ ok: false, error: "Unable to update password." }, 503);
  }
}
