import { formatZodFieldErrors } from "@/lib/admin/client-project-validation";
import {
  provisionClientPortalAccess,
  updateClientPortalAccess,
} from "@/lib/admin/client-portal";
import { adminJson, guardAdminMutation } from "@/lib/admin/mutation-guard";
import {
  adminProvisionPortalSchema,
  adminUpdatePortalAccessSchema,
} from "@/lib/portal/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  context: { params: Promise<{ clientId: string }> },
) {
  const guard = await guardAdminMutation(request, {
    requireJson: true,
    maxBytes: 8_192,
    unavailableMessage: "Unable to provision portal access.",
  });
  if (!guard.ok) return guard.response;

  const parsed = adminProvisionPortalSchema.safeParse(guard.body);
  if (!parsed.success) {
    return adminJson(
      {
        ok: false,
        error: "Please check the highlighted portal account fields.",
        fieldErrors: formatZodFieldErrors(parsed.error),
      },
      400,
    );
  }

  const { clientId } = await context.params;
  const normalizedClientId = clientId?.trim();
  if (!normalizedClientId || normalizedClientId.length > 80) {
    return adminJson({ ok: false, error: "Client not found." }, 404);
  }

  try {
    const result = await provisionClientPortalAccess(normalizedClientId, guard.admin.id, parsed.data);
    switch (result.kind) {
      case "client_not_found":
        return adminJson({ ok: false, error: "Client not found." }, 404);
      case "already_exists":
        return adminJson({ ok: false, error: "This client already has a portal account." }, 409);
      case "email_in_use":
        return adminJson(
          {
            ok: false,
            error: "Another portal account already uses this email address.",
            fieldErrors: { email: "Email address is already in use." },
          },
          409,
        );
      case "created":
        return adminJson({ ok: true, portalUser: result.portalUser }, 201);
    }
  } catch {
    return adminJson({ ok: false, error: "Unable to provision portal access." }, 503);
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ clientId: string }> },
) {
  const guard = await guardAdminMutation(request, {
    requireJson: true,
    maxBytes: 8_192,
    unavailableMessage: "Unable to update portal access.",
  });
  if (!guard.ok) return guard.response;

  const parsed = adminUpdatePortalAccessSchema.safeParse(guard.body);
  if (!parsed.success) {
    return adminJson(
      {
        ok: false,
        error: "Please check the highlighted portal account fields.",
        fieldErrors: formatZodFieldErrors(parsed.error),
      },
      400,
    );
  }

  const { clientId } = await context.params;
  const normalizedClientId = clientId?.trim();
  if (!normalizedClientId || normalizedClientId.length > 80) {
    return adminJson({ ok: false, error: "Client not found." }, 404);
  }

  try {
    const result = await updateClientPortalAccess(normalizedClientId, guard.admin.id, parsed.data);
    switch (result.kind) {
      case "not_found":
        return adminJson({ ok: false, error: "Client portal account not found." }, 404);
      case "email_in_use":
        return adminJson(
          {
            ok: false,
            error: "Another portal account already uses this email address.",
            fieldErrors: { email: "Email address is already in use." },
          },
          409,
        );
      case "updated":
        return adminJson(
          {
            ok: true,
            portalUser: result.portalUser,
            sessionsRevoked: result.sessionsRevoked,
          },
          200,
        );
    }
  } catch {
    return adminJson({ ok: false, error: "Unable to update portal access." }, 503);
  }
}
