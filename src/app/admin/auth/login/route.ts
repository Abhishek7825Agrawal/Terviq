import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { recordAdminAuditEvent } from "@/lib/admin/audit";
import { createAdminSession, ADMIN_SESSION_COOKIE, ADMIN_SESSION_TTL_SECONDS, revokeAdminSession } from "@/lib/admin/session";
import { hashAdminPassword, verifyAdminPassword } from "@/lib/admin/password";
import { checkAdminLoginRateLimit } from "@/lib/admin/rate-limit";
import { isSameOriginMutation, requestClientKey } from "@/lib/admin/request-security";
import { getDatabase } from "@/prisma/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_REQUEST_BYTES = 4_096;
const loginSchema = z.object({
  email: z.email().max(254),
  password: z.string().min(1).max(1_024),
}).strict();

function json(body: object, status: number, headers?: HeadersInit) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store, private", ...headers } });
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

  const body = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(body);
}

function invalidCredentials() {
  return json({ ok: false, error: "Invalid email or password." }, 401);
}

export async function POST(request: NextRequest) {
  if (!isSameOriginMutation(request)) return json({ ok: false, error: "Unable to process this request." }, 403);
  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    return json({ ok: false, error: "Unable to process this request." }, 415);
  }

  let rawBody: string | null;
  try {
    rawBody = await readLimitedBody(request);
  } catch {
    return json({ ok: false, error: "Unable to process this request." }, 400);
  }
  if (rawBody === null) return json({ ok: false, error: "Unable to process this request." }, 413);

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return json({ ok: false, error: "Invalid email or password." }, 401);
  }

  const parsed = loginSchema.safeParse(payload);
  if (!parsed.success || new TextEncoder().encode(parsed.data?.password ?? "").byteLength > 1_024) {
    const rate = checkAdminLoginRateLimit(requestClientKey(request), undefined);
    if (!rate.allowed) {
      return json({ ok: false, error: "Too many attempts. Try again later." }, 429, { "Retry-After": String(rate.retryAfterSeconds) });
    }
    return invalidCredentials();
  }

  const email = parsed.data.email.trim().toLowerCase();
  const password = parsed.data.password;
  const rate = checkAdminLoginRateLimit(requestClientKey(request), email);
  if (!rate.allowed) {
    return json({ ok: false, error: "Too many attempts. Try again later." }, 429, { "Retry-After": String(rate.retryAfterSeconds) });
  }

  try {
    const database = getDatabase();
    const admin = await database.orm.public.AdminUser
      .where({ email })
      .select("id", "passwordHash", "isActive")
      .first();

    const passwordMatches = admin
      ? await verifyAdminPassword(admin.passwordHash, password)
      : (await hashAdminPassword(password), false);

    if (!admin || !passwordMatches || !admin.isActive) return invalidCredentials();

    const existingToken = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
    if (existingToken) await revokeAdminSession(existingToken);
    const session = await createAdminSession(admin.id);
    await recordAdminAuditEvent({
      adminUserId: admin.id,
      action: "ADMIN_LOGIN",
      targetType: "ADMIN_USER",
      targetId: admin.id,
      summary: "Signed in to admin workspace.",
    });
    const response = json({ ok: true }, 200);
    response.cookies.set(ADMIN_SESSION_COOKIE, session.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/admin",
      expires: session.expiresAt,
      maxAge: ADMIN_SESSION_TTL_SECONDS,
    });
    return response;
  } catch {
    return json({ ok: false, error: "Sign-in is temporarily unavailable. Please try again." }, 503);
  }
}
