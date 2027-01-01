import "server-only";
import { NextResponse } from "next/server";
import { isSameOriginMutation } from "@/lib/admin/request-security";
import { readLimitedJson } from "@/lib/admin/route-json";
import {
  PortalUnauthorizedError,
  requirePortalClient,
  type PortalClientIdentity,
} from "@/lib/portal/session";

export function portalJson(body: object, status: number) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store, private" },
  });
}

type PortalMutationGuardOptions = {
  requireJson?: boolean;
  maxBytes?: number;
  unavailableMessage?: string;
};

type PortalMutationGuardResult =
  | { ok: true; client: PortalClientIdentity; body: unknown }
  | { ok: false; response: NextResponse };

export async function guardPortalMutation(
  request: Request,
  options: PortalMutationGuardOptions = {},
): Promise<PortalMutationGuardResult> {
  const {
    requireJson = true,
    maxBytes = 8_192,
    unavailableMessage = "Unable to process this request.",
  } = options;

  let client: PortalClientIdentity;
  try {
    client = await requirePortalClient();
  } catch (error) {
    if (error instanceof PortalUnauthorizedError) {
      return { ok: false, response: portalJson({ ok: false, error: "Authentication required." }, 401) };
    }
    return { ok: false, response: portalJson({ ok: false, error: unavailableMessage }, 503) };
  }

  if (!isSameOriginMutation(request)) {
    return { ok: false, response: portalJson({ ok: false, error: "Unable to process this request." }, 403) };
  }

  if (!requireJson) {
    return { ok: true, client, body: undefined };
  }

  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    return { ok: false, response: portalJson({ ok: false, error: "A JSON request is required." }, 415) };
  }

  const payload = await readLimitedJson(request, maxBytes);
  if (!payload.ok) {
    return {
      ok: false,
      response: portalJson({ ok: false, error: "The request body is invalid or too large." }, payload.status),
    };
  }

  return { ok: true, client, body: payload.value };
}
