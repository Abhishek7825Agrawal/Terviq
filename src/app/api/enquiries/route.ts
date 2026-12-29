import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { allServiceSummaries } from "@/config/services";
import { sendEnquiryEmails } from "@/lib/enquiries/email";
import { checkEnquiryRateLimit } from "@/lib/enquiries/rate-limit";
import { enquiryInputSchema, normalizeEnquiryInput } from "@/lib/enquiries/validation";
import { getDatabase } from "@/prisma/db";

export const runtime = "nodejs";

const MAX_REQUEST_BYTES = 16 * 1024;
const validServices = new Set(allServiceSummaries.map(({ slug }) => slug));

function json(body: object, status: number, headers?: HeadersInit) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

function clientKey(request: Request) {
  const realIp = request.headers.get("x-real-ip")?.trim();
  const forwardedValues = request.headers.get("x-forwarded-for")?.split(",").map((value) => value.trim()).filter(Boolean);
  const forwarded = forwardedValues?.at(-1);
  return realIp || forwarded || "unknown-client";
}

async function readLimitedBody(request: Request) {
  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > MAX_REQUEST_BYTES) return null;
  if (!request.body) return "";
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_REQUEST_BYTES) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const combined = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(combined);
}

function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const expected = process.env.APP_URL ? new URL(process.env.APP_URL).origin : new URL(request.url).origin;
    return new URL(origin).origin === expected;
  } catch {
    return false;
  }
}

function newEnquiryNumber() {
  const year = new Date().getUTCFullYear();
  return `TVQ-${year}-${randomBytes(4).toString("hex").toUpperCase()}`;
}

function isUniqueViolation(error: unknown) {
  return typeof error === "object" && error !== null && "sqlState" in error && error.sqlState === "23505";
}

export async function POST(request: Request) {
  const rate = checkEnquiryRateLimit(clientKey(request));
  if (!rate.allowed) {
    return json({ ok: false, error: "Too many requests. Please try again later." }, 429, { "Retry-After": String(rate.retryAfterSeconds) });
  }
  if (!sameOrigin(request)) return json({ ok: false, error: "Unable to process this request." }, 403);
  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    return json({ ok: false, error: "A JSON request is required." }, 415);
  }

  let rawBody: string | null;
  try {
    rawBody = await readLimitedBody(request);
  } catch {
    return json({ ok: false, error: "Unable to read this request." }, 400);
  }
  if (rawBody === null) return json({ ok: false, error: "The request is too large." }, 413);

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return json({ ok: false, error: "The request body is not valid JSON." }, 400);
  }
  if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
    return json({ ok: false, error: "The request body is invalid." }, 400);
  }
  const record = payload as Record<string, unknown>;
  if (typeof record.website === "string" && record.website.trim()) {
    return json({ ok: false, error: "Unable to process this request." }, 400);
  }

  const parsed = enquiryInputSchema.safeParse(record);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? "");
      if (field && !fieldErrors[field]) fieldErrors[field] = issue.message;
    }
    return json({ ok: false, error: "Please check the highlighted fields.", fieldErrors }, 400);
  }
  if (!validServices.has(parsed.data.service)) {
    return json({ ok: false, error: "Select one of the listed services.", fieldErrors: { service: "Select a valid service." } }, 400);
  }

  const idempotencyKey = request.headers.get("idempotency-key")?.trim() ?? "";
  if (!/^[a-zA-Z0-9._:-]{8,128}$/.test(idempotencyKey)) {
    return json({ ok: false, error: "The request could not be verified. Refresh the page and try again." }, 400);
  }

  if (!process.env.DATABASE_URL) {
    return json({ ok: false, error: "The enquiry service is temporarily unavailable. Please try again later." }, 503);
  }
  const database = getDatabase();

  try {
    const existing = await database.orm.public.Enquiry.where({ idempotencyKey }).first();
    if (existing) return json({ ok: true, enquiryNumber: existing.enquiryNumber, acknowledgementStatus: "unavailable" }, 200);

    const input = normalizeEnquiryInput(parsed.data);
    let saved;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        saved = await database.orm.public.Enquiry.create({
          enquiryNumber: newEnquiryNumber(),
          idempotencyKey,
          fullName: input.fullName,
          email: input.email,
          phone: input.phone,
          companyName: input.companyName ?? null,
          service: input.service,
          description: input.description,
          budget: input.budget ?? null,
          timeline: input.timeline ?? null,
          referenceWebsite: input.referenceWebsite ?? null,
          additionalRequirements: input.additionalRequirements ?? null,
          status: "NEW",
        });
        break;
      } catch (error) {
        if (!isUniqueViolation(error)) throw error;
        const duplicateRequest = await database.orm.public.Enquiry.where({ idempotencyKey }).first();
        if (duplicateRequest) return json({ ok: true, enquiryNumber: duplicateRequest.enquiryNumber, acknowledgementStatus: "unavailable" }, 200);
        if (attempt === 2) throw error;
      }
    }
    if (!saved) throw new Error("ENQUIRY_PERSISTENCE_FAILED");

    let acknowledgementStatus: "sent" | "not_configured" | "failed" = "not_configured";
    try {
      acknowledgementStatus = await sendEnquiryEmails({
        enquiryNumber: saved.enquiryNumber,
        fullName: saved.fullName,
        email: saved.email,
        service: saved.service,
        description: saved.description,
        submittedAt: saved.createdAt,
      });
    } catch {
      acknowledgementStatus = "failed";
    }
    return json({ ok: true, enquiryNumber: saved.enquiryNumber, acknowledgementStatus }, 201);
  } catch {
    return json({ ok: false, error: "The enquiry could not be saved. Please try again later." }, 503);
  }
}
