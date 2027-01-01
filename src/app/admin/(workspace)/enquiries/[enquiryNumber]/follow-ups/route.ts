import { NextResponse } from "next/server";
import { z } from "zod";
import { isSameOriginMutation } from "@/lib/admin/request-security";
import { AdminUnauthorizedError, requireAdmin } from "@/lib/admin/session";
import { readLimitedJson } from "@/lib/admin/route-json";
import { getDatabase } from "@/prisma/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const followUpSchema = z.object({ scheduledFor: z.iso.datetime({ offset: true }) }).strict();

function json(body: object, status: number) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store, private" } });
}

export async function POST(request: Request, context: { params: Promise<{ enquiryNumber: string }> }) {
  let admin;
  try {
    admin = await requireAdmin();
  } catch (error) {
    if (error instanceof AdminUnauthorizedError) return json({ ok: false, error: "Authentication required." }, 401);
    return json({ ok: false, error: "Unable to schedule this follow-up." }, 503);
  }
  if (!isSameOriginMutation(request)) return json({ ok: false, error: "Unable to process this request." }, 403);
  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    return json({ ok: false, error: "A JSON request is required." }, 415);
  }

  const payload = await readLimitedJson(request, 1_024);
  if (!payload.ok) return json({ ok: false, error: "The follow-up request is invalid." }, payload.status);
  const parsed = followUpSchema.safeParse(payload.value);
  const scheduledFor = parsed.success ? new Date(parsed.data.scheduledFor) : null;
  if (!parsed.success || !scheduledFor || !Number.isFinite(scheduledFor.getTime()) || scheduledFor <= new Date()) {
    return json({ ok: false, error: "Choose a valid future follow-up date and time." }, 400);
  }

  const { enquiryNumber } = await context.params;
  if (!enquiryNumber || enquiryNumber.length > 80) return json({ ok: false, error: "Enquiry not found." }, 404);
  try {
    const database = getDatabase();
    const enquiry = await database.orm.public.Enquiry.where({ enquiryNumber }).select("id").first();
    if (!enquiry) return json({ ok: false, error: "Enquiry not found." }, 404);
    const followUp = await database.orm.public.EnquiryFollowUp.create({
      enquiryId: enquiry.id,
      createdByAdminUserId: admin.id,
      scheduledFor,
    });
    return json({ ok: true, followUpId: followUp.id }, 201);
  } catch {
    return json({ ok: false, error: "Unable to schedule this follow-up." }, 503);
  }
}
