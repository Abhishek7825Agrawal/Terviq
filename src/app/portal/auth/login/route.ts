import { NextRequest, NextResponse } from "next/server";
import { hashAdminPassword, verifyAdminPassword } from "@/lib/admin/password";
import { isSameOriginMutation, requestClientKey } from "@/lib/admin/request-security";
import { readLimitedJson } from "@/lib/admin/route-json";
import { recordClientAuditEvent } from "@/lib/portal/audit";
import { checkPortalLoginRateLimit } from "@/lib/portal/rate-limit";
import {
  createClientSession,
  PORTAL_SESSION_COOKIE,
  PORTAL_SESSION_TTL_SECONDS,
  revokeClientSession,
} from "@/lib/portal/session";
import { portalLoginSchema } from "@/lib/portal/validation";
import { getDatabase } from "@/prisma/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_REQUEST_BYTES = 4_096;

function json(body: object, status: number, headers?: HeadersInit) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store, private", ...headers },
  });
}

function invalidCredentials() {
  return json({ ok: false, error: "Invalid email or password." }, 401);
}

export async function POST(request: NextRequest) {
  if (!isSameOriginMutation(request)) {
    return json({ ok: false, error: "Unable to process this request." }, 403);
  }
  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    return json({ ok: false, error: "Unable to process this request." }, 415);
  }

  const payload = await readLimitedJson(request, MAX_REQUEST_BYTES);
  if (!payload.ok) {
    return json({ ok: false, error: "Unable to process this request." }, payload.status);
  }

  const parsed = portalLoginSchema.safeParse(payload.value);
  if (!parsed.success || new TextEncoder().encode(parsed.data?.password ?? "").byteLength > 1_024) {
    const rate = checkPortalLoginRateLimit(requestClientKey(request), undefined);
    if (!rate.allowed) {
      return json({ ok: false, error: "Too many attempts. Try again later." }, 429, {
        "Retry-After": String(rate.retryAfterSeconds),
      });
    }
    return invalidCredentials();
  }

  const email = parsed.data.email.trim().toLowerCase();
  const password = parsed.data.password;
  const rate = checkPortalLoginRateLimit(requestClientKey(request), email);
  if (!rate.allowed) {
    return json({ ok: false, error: "Too many attempts. Try again later." }, 429, {
      "Retry-After": String(rate.retryAfterSeconds),
    });
  }

  try {
    const database = getDatabase();
    const clientUser = await database.orm.public.ClientUser
      .where({ email })
      .select("id", "passwordHash", "isActive")
      .first();

    const passwordMatches = clientUser
      ? await verifyAdminPassword(clientUser.passwordHash, password)
      : (await hashAdminPassword(password), false);

    if (!clientUser || !passwordMatches || !clientUser.isActive) {
      return invalidCredentials();
    }

    const existingToken = request.cookies.get(PORTAL_SESSION_COOKIE)?.value;
    if (existingToken) await revokeClientSession(existingToken);

    const session = await database.transaction(async (tx) => {
      await tx.orm.public.ClientUser
        .where({ id: clientUser.id })
        .updateFirst({ lastLoginAt: new Date() });

      const created = await createClientSession(clientUser.id, tx);

      await recordClientAuditEvent(
        {
          clientUserId: clientUser.id,
          action: "PORTAL_LOGIN",
          targetType: "CLIENT_USER",
          targetId: clientUser.id,
          summary: "Signed in to client portal.",
        },
        tx,
      );

      return created;
    });

    const response = json({ ok: true }, 200);
    response.cookies.set(PORTAL_SESSION_COOKIE, session.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/portal",
      expires: session.expiresAt,
      maxAge: PORTAL_SESSION_TTL_SECONDS,
    });
    return response;
  } catch {
    return json({ ok: false, error: "Sign-in is temporarily unavailable. Please try again." }, 503);
  }
}
