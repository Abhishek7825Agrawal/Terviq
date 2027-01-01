import { NextRequest, NextResponse } from "next/server";
import { isSameOriginMutation } from "@/lib/admin/request-security";
import { recordClientAuditEvent } from "@/lib/portal/audit";
import {
  getClientForSessionToken,
  PORTAL_SESSION_COOKIE,
  revokeClientSession,
} from "@/lib/portal/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  if (!isSameOriginMutation(request)) {
    return NextResponse.json(
      { ok: false, error: "Unable to process this request." },
      { status: 403, headers: { "Cache-Control": "no-store, private" } },
    );
  }

  try {
    const token = request.cookies.get(PORTAL_SESSION_COOKIE)?.value;
    const clientUser = token ? await getClientForSessionToken(token) : null;
    if (token) await revokeClientSession(token);
    if (clientUser) {
      await recordClientAuditEvent({
        clientUserId: clientUser.clientUserId,
        action: "PORTAL_LOGOUT",
        targetType: "CLIENT_USER",
        targetId: clientUser.clientUserId,
        summary: "Signed out of client portal.",
      });
    }

    const response = new NextResponse(null, {
      status: 204,
      headers: { "Cache-Control": "no-store, private" },
    });
    response.cookies.set(PORTAL_SESSION_COOKIE, "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/portal",
      expires: new Date(0),
      maxAge: 0,
    });
    return response;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Sign-out is temporarily unavailable. Please try again." },
      { status: 503, headers: { "Cache-Control": "no-store, private" } },
    );
  }
}
