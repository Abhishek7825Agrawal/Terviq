import { NextResponse } from "next/server";
import { getClientSession } from "@/lib/portal/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const client = await getClientSession();
  if (!client) {
    return NextResponse.json(
      { authenticated: false },
      { status: 401, headers: { "Cache-Control": "no-store, private" } },
    );
  }

  return NextResponse.json(
    {
      authenticated: true,
      clientUser: {
        id: client.clientUserId,
        clientId: client.clientId,
        clientNumber: client.clientNumber,
        clientName: client.clientName,
        email: client.email,
        displayName: client.displayName,
      },
    },
    { status: 200, headers: { "Cache-Control": "no-store, private" } },
  );
}
