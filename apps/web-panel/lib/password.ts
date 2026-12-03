import { scryptSync } from "node:crypto";
import { safeEqual } from "@/lib/security";

export function verifyPanelPassword(password: string) {
  const encoded = process.env.PANEL_PASSWORD_HASH;
  if (!encoded) return false;
  const [kind, n, r, p, salt, expected] = encoded.split("$");
  if (kind !== "scrypt" || !n || !r || !p || !salt || !expected) return false;
  try { const actual = scryptSync(password, Buffer.from(salt, "base64url"), Buffer.from(expected, "base64url").length, { N: Number(n), r: Number(r), p: Number(p), maxmem: 128 * 1024 * 1024 }).toString("base64url"); return safeEqual(actual, expected); } catch { return false; }
}
