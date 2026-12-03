import { cookies } from "next/headers";
import { EncryptJWT, jwtDecrypt } from "jose";
import { createHash } from "node:crypto";

const encoder = new TextEncoder();
const key = () => createHash("sha256").update(required("SESSION_SECRET")).digest();
const cookieName = "shop_session";
export type Session = { panel: true; riotSub?: string; providerAccessToken?: string };

function required(name: string) { const value = process.env[name]; if (!value || value.length < 32) throw new Error(`${name} is not configured`); return value; }
export async function seal(session: Session) { return new EncryptJWT(session).setProtectedHeader({ alg: "dir", enc: "A256GCM" }).setIssuedAt().setExpirationTime("30m").encrypt(key()); }
export async function readSession(): Promise<Session | null> { try { const token = (await cookies()).get(cookieName)?.value; if (!token) return null; return (await jwtDecrypt(token, key())).payload as Session; } catch { return null; } }
export async function setSession(session: Session) { (await cookies()).set(cookieName, await seal(session), { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: 1800 }); }
export async function clearSession() { (await cookies()).set(cookieName, "", { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: 0 }); }
