import { NextResponse } from "next/server";
import { AdminUnauthorizedError, requireAdmin } from "@/lib/admin/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdmin();
    return NextResponse.json({ authenticated: true }, { headers: { "Cache-Control": "no-store, private" } });
  } catch (error) {
    if (error instanceof AdminUnauthorizedError) {
      return NextResponse.json({ authenticated: false }, { status: 401, headers: { "Cache-Control": "no-store, private" } });
    }
    return NextResponse.json({ authenticated: false }, { status: 503, headers: { "Cache-Control": "no-store, private" } });
  }
}
