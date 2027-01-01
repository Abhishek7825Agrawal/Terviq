import { NextResponse } from "next/server";
import { z } from "zod";
import { isSameOriginMutation } from "@/lib/admin/request-security";
import { AdminUnauthorizedError, requireAdmin } from "@/lib/admin/session";
import { readLimitedJson } from "@/lib/admin/route-json";
import { getDatabase } from "@/prisma/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const completeSchema = z.object({}).strict();

function json(body: object, status: number) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store, private" } });
}

export async function POST(request: Request, context: { params: Promise<{ enquiryNumber: string; followUpId: string }> }) {
  let admin;
  try {
    admin = await requireAdmin();
  } catch (error) {
    if (error instanceof AdminUnauthorizedError) return json({ ok: false, error: "Authentication required." }, 401);
    return json({ ok: false, error: "Unable to complete this follow-up." }, 503);
  }
  if (!isSameOriginMutation(request)) return json({ ok: false, error: "Unable to process this request." }, 403);
  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    return json({ ok: false, error: "A JSON request is required." }, 415);
  }
  const payload = await readLimitedJson(request, 128);
  if (!payload.ok) return json({ ok: false, error: "The completion request is invalid." }, payload.status);
  if (!completeSchema.safeParse(payload.value).success) return json({ ok: false, error: "The completion request is invalid." }, 400);

  const { enquiryNumber, followUpId } = await context.params;
  if (!enquiryNumber || enquiryNumber.length > 80 || !followUpId || followUpId.length > 80) {
    return json({ ok: false, error: "Follow-up not found." }, 404);
  }
  try {
    const result = await getDatabase().transaction(async (tx) => {
      const enquiry = await tx.orm.public.Enquiry.where({ enquiryNumber }).select("id").first();
      if (!enquiry) return { kind: "missing" as const };
      const followUp = await tx.orm.public.EnquiryFollowUp
        .where({ id: followUpId, enquiryId: enquiry.id })
        .forUpdate()
        .select("id", "completedAt")
        .first();
      if (!followUp) return { kind: "missing" as const };
      if (followUp.completedAt) return { kind: "unchanged" as const };
      await tx.orm.public.EnquiryFollowUp.where({ id: followUp.id }).updateFirst({
        completedAt: new Date(),
        completedByAdminUserId: admin.id,
      });
      return { kind: "completed" as const };
    });
    if (result.kind === "missing") return json({ ok: false, error: "Follow-up not found." }, 404);
    return json({ ok: true, changed: result.kind === "completed" }, 200);
  } catch {
    return json({ ok: false, error: "Unable to complete this follow-up." }, 503);
  }
}
