import { NextResponse } from "next/server";
import { getPgPool } from "@/prisma/pool";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const timestamp = new Date().toISOString();

  try {
    await getPgPool().query("SELECT 1");
    return NextResponse.json(
      { status: "ok", timestamp },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      { status: "unavailable", timestamp },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
