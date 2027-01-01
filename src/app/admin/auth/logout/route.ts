import { NextRequest, NextResponse } from "next/server";
import { recordAdminAuditEvent } from "@/lib/admin/audit";
import { ADMIN_SESSION_COOKIE, getAdminForSessionToken, revokeAdminSession } from "@/lib/admin/session";
import { isSameOriginMutation } from "@/lib/admin/request-security";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  if (!isSameOriginMutation(request)) {
    return NextResponse.json({ ok: false, error: "Unable to process this request." }, {
      status: 403,
      headers: { "Cache-Control": "no-store, private" },
    });
  }

  try {
    const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
    const admin = token ? await getAdminForSessionToken(token) : null;
    if (token) await revokeAdminSession(token);
    if (admin) {
      await recordAdminAuditEvent({
        adminUserId: admin.id,
        action: "ADMIN_LOGOUT",
        targetType: "ADMIN_USER",
        targetId: admin.id,
        summary: "Signed out of admin workspace.",
      });
    }
    const response = new NextResponse(null, { status: 204, headers: { "Cache-Control": "no-store, private" } });
    response.cookies.set(ADMIN_SESSION_COOKIE, "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/admin",
      expires: new Date(0),
      maxAge: 0,
    });
    return response;
  } catch {
    return NextResponse.json({ ok: false, error: "Sign-out is temporarily unavailable. Please try again." }, {
      status: 503,
      headers: { "Cache-Control": "no-store, private" },
    });
  }
}
