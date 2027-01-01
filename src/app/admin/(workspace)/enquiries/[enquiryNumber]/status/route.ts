import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isSameOriginMutation } from "@/lib/admin/request-security";
import { ENQUIRY_STATUSES } from "@/lib/admin/enquiry-status";
import { AdminUnauthorizedError, requireAdmin } from "@/lib/admin/session";
import { getDatabase } from "@/prisma/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const statusSchema = z.object({ status: z.enum(ENQUIRY_STATUSES) }).strict();

function json(body: object, status: number) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store, private" } });
}

export async function POST(request: NextRequest, context: { params: Promise<{ enquiryNumber: string }> }) {
  let admin;
  try {
    admin = await requireAdmin();
  } catch (error) {
    if (error instanceof AdminUnauthorizedError) return json({ ok: false, error: "Authentication required." }, 401);
    return json({ ok: false, error: "Unable to update enquiry status." }, 503);
  }

  if (!isSameOriginMutation(request)) return json({ ok: false, error: "Unable to process this request." }, 403);
  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > 1_024) return json({ ok: false, error: "Invalid status update." }, 400);

  let rawBody: string;
  try {
    if (!request.body) return json({ ok: false, error: "Invalid status update." }, 400);
    const reader = request.body.getReader();
    const chunks: Uint8Array[] = [];
    let byteLength = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      byteLength += value.byteLength;
      if (byteLength > 1_024) {
        await reader.cancel();
        return json({ ok: false, error: "Invalid status update." }, 400);
      }
      chunks.push(value);
    }
    const bytes = new Uint8Array(byteLength);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
    rawBody = new TextDecoder().decode(bytes);
  } catch {
    return json({ ok: false, error: "Invalid status update." }, 400);
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return json({ ok: false, error: "Invalid status update." }, 400);
  }
  const parsed = statusSchema.safeParse(body);
  if (!parsed.success) return json({ ok: false, error: "Select a valid enquiry status." }, 400);

  const { enquiryNumber } = await context.params;
  if (!enquiryNumber || enquiryNumber.length > 80) return json({ ok: false, error: "Enquiry not found." }, 404);

  try {
    const result = await getDatabase().transaction(async (tx) => {
      const enquiry = await tx.orm.public.Enquiry
        .where({ enquiryNumber })
        .forUpdate()
        .select("id", "status")
        .first();
      if (!enquiry) return { kind: "missing" as const };
      if (enquiry.status === parsed.data.status) return { kind: "unchanged" as const, status: enquiry.status };

      await tx.orm.public.Enquiry.where({ id: enquiry.id }).updateFirst({ status: parsed.data.status });
      await tx.orm.public.EnquiryStatusChange.create({
        enquiryId: enquiry.id,
        adminUserId: admin.id,
        previousStatus: enquiry.status,
        newStatus: parsed.data.status,
      });
      return { kind: "updated" as const, status: parsed.data.status };
    });

    if (result.kind === "missing") return json({ ok: false, error: "Enquiry not found." }, 404);
    return json({ ok: true, status: result.status, changed: result.kind === "updated" }, 200);
  } catch {
    return json({ ok: false, error: "Unable to update enquiry status." }, 503);
  }
}
