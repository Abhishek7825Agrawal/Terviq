import "server-only";

export function isSameOriginMutation(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;

  try {
    const requestOrigin = new URL(request.url).origin;
    const expectedOrigin = process.env.APP_URL ? new URL(process.env.APP_URL).origin : requestOrigin;
    return new URL(origin).origin === expectedOrigin && requestOrigin === expectedOrigin;
  } catch {
    return false;
  }
}

export function requestClientKey(request: Request) {
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 128);

  const forwardedFor = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwardedFor?.slice(0, 128) || "unknown-client";
}
