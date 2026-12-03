import { timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

export const noStore = { "Cache-Control": "no-store, max-age=0", "X-Content-Type-Options": "nosniff" };

export function sameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin) return origin === new URL(request.url).origin;
  // Bazı mobil tarayıcılar klasik form POST'larında Origin göndermiyor.
  // Oturum çerezi SameSite=Strict olduğu için bu durumda çapraz-site çerez
  // taşınmaz; Fetch Metadata varsa yine açıkça doğruluyoruz.
  const site = request.headers.get("sec-fetch-site");
  return site === null || site === "same-origin" || site === "same-site" || site === "none";
}

export function safeEqual(a: string, b: string) {
  const left = Buffer.from(a); const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

const hits = new Map<string, { count: number; reset: number }>();
export function allowRate(request: NextRequest, limit = 20, windowMs = 60_000) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const now = Date.now(); const item = hits.get(ip);
  const current = !item || item.reset < now ? { count: 1, reset: now + windowMs } : { ...item, count: item.count + 1 };
  hits.set(ip, current);
  return current.count <= limit;
}

export function error(status: number, message: string) {
  return NextResponse.json({ error: message }, { status, headers: noStore });
}
