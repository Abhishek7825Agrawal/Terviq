import "server-only";
import { createHash } from "node:crypto";

const WINDOW_MS = 15 * 60 * 1000;
const EMAIL_LIMIT = 6;
const IP_LIMIT = 30;
const MAX_BUCKETS = 20_000;

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();
let lastCleanupAt = 0;

function digest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

function consume(key: string, limit: number, now: number) {
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    if (buckets.size >= MAX_BUCKETS) {
      return { allowed: false, retryAfterSeconds: Math.ceil(WINDOW_MS / 1000) };
    }
    buckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true, retryAfterSeconds: 0 };
  }
  if (bucket.count >= limit) {
    return { allowed: false, retryAfterSeconds: Math.ceil((bucket.resetAt - now) / 1000) };
  }
  bucket.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

export function checkPortalLoginRateLimit(ipAddress: string, normalizedEmail: string | undefined, now = Date.now()) {
  if (now - lastCleanupAt >= 60_000 || buckets.size >= MAX_BUCKETS) {
    for (const [key, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(key);
    }
    lastCleanupAt = now;
  }

  const ipResult = consume(`portal:ip:${digest(ipAddress)}`, IP_LIMIT, now);
  if (!ipResult.allowed) return ipResult;
  if (!normalizedEmail) return ipResult;

  const emailResult = consume(`portal:email:${digest(normalizedEmail)}`, EMAIL_LIMIT, now);
  if (!emailResult.allowed) return emailResult;

  return { allowed: true, retryAfterSeconds: 0 };
}
