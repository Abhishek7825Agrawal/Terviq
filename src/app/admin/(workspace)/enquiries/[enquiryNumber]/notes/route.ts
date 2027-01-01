import { NextResponse } from "next/server";
import { z } from "zod";
import { isSameOriginMutation } from "@/lib/admin/request-security";
import { AdminUnauthorizedError, requireAdmin } from "@/lib/admin/session";
import { readLimitedJson } from "@/lib/admin/route-json";
import { getDatabase } from "@/prisma/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const noteSchema = z.object({ body: z.string().trim().min(1).max(5_000) }).strict();

function json(body: object, status: number) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store, private" } });
}

export async function POST(request: Request, context: { params: Promise<{ enquiryNumber: string }> }) {
  let admin;
  try {
    admin = await requireAdmin();
  } catch (error) {
    if (error instanceof AdminUnauthorizedError) return json({ ok: false, error: "Authentication required." }, 401);
    return json({ ok: false, error: "Unable to save this note." }, 503);
  }
  if (!isSameOriginMutation(request)) return json({ ok: false, error: "Unable to process this request." }, 403);
  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    return json({ ok: false, error: "A JSON request is required." }, 415);
  }

  const payload = await readLimitedJson(request, 6_000);
  if (!payload.ok) return json({ ok: false, error: "The note request is invalid or too large." }, payload.status);
  const parsed = noteSchema.safeParse(payload.value);
  if (!parsed.success || new TextEncoder().encode(parsed.data?.body ?? "").byteLength > 5_000) {
    return json({ ok: false, error: "Enter a note of up to 5,000 bytes." }, 400);
  }

  const { enquiryNumber } = await context.params;
  if (!enquiryNumber || enquiryNumber.length > 80) return json({ ok: false, error: "Enquiry not found." }, 404);
  try {
    const database = getDatabase();
    const enquiry = await database.orm.public.Enquiry.where({ enquiryNumber }).select("id").first();
    if (!enquiry) return json({ ok: false, error: "Enquiry not found." }, 404);
    const note = await database.orm.public.EnquiryInternalNote.create({
      enquiryId: enquiry.id,
      adminUserId: admin.id,
      body: parsed.data.body,
    });
    return json({ ok: true, noteId: note.id }, 201);
  } catch {
    return json({ ok: false, error: "Unable to save this note." }, 503);
  }
}
