import "server-only";
import { NextResponse } from "next/server";
import { isSameOriginMutation } from "@/lib/admin/request-security";
import { readLimitedJson } from "@/lib/admin/route-json";
import { AdminUnauthorizedError, requireAdmin, type AdminIdentity } from "@/lib/admin/session";

export function adminJson(body: object, status: number) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store, private" },
  });
}

type MutationGuardOptions = {
  requireJson?: boolean;
  maxBytes?: number;
  unavailableMessage?: string;
};

type MutationGuardResult =
  | { ok: true; admin: AdminIdentity; body: unknown }
  | { ok: false; response: NextResponse };

export async function guardAdminMutation(
  request: Request,
  options: MutationGuardOptions = {},
): Promise<MutationGuardResult> {
  const {
    requireJson = true,
    maxBytes = 16_384,
    unavailableMessage = "Unable to process this request.",
  } = options;

  let admin: AdminIdentity;
  try {
    admin = await requireAdmin();
  } catch (error) {
    if (error instanceof AdminUnauthorizedError) {
      return { ok: false, response: adminJson({ ok: false, error: "Authentication required." }, 401) };
    }
    return { ok: false, response: adminJson({ ok: false, error: unavailableMessage }, 503) };
  }

  if (!isSameOriginMutation(request)) {
    return { ok: false, response: adminJson({ ok: false, error: "Unable to process this request." }, 403) };
  }

  if (!requireJson) {
    return { ok: true, admin, body: undefined };
  }

  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    return { ok: false, response: adminJson({ ok: false, error: "A JSON request is required." }, 415) };
  }

  const payload = await readLimitedJson(request, maxBytes);
  if (!payload.ok) {
    return {
      ok: false,
      response: adminJson({ ok: false, error: "The request body is invalid or too large." }, payload.status),
    };
  }

  return { ok: true, admin, body: payload.value };
}
