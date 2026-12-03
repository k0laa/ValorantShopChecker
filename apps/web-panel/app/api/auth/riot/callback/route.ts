import { NextRequest, NextResponse } from "next/server";
import { jwtDecrypt } from "jose";
import { exchange } from "@/lib/riot-oauth";
import { readSession, setSession } from "@/lib/session";
import { error, noStore, safeEqual } from "@/lib/security";
const key=()=>new TextEncoder().encode(process.env.OAUTH_TRANSIENT_SECRET || "");
export async function GET(request: NextRequest) { try { const panel=await readSession(); const state=request.nextUrl.searchParams.get("state"), code=request.nextUrl.searchParams.get("code"), token=request.cookies.get("oauth_transient")?.value; if (!panel?.panel || !state || !code || !token) return error(400,"invalid callback"); const transient=(await jwtDecrypt(token,key())).payload as {state:string;nonce:string;verifier:string}; if (!safeEqual(state,transient.state)) return error(400,"invalid callback"); const identity=await exchange(code,transient); await setSession({panel:true,riotSub:identity.sub,providerAccessToken:identity.accessToken}); const response=NextResponse.redirect(new URL("/shop",request.url),{headers:noStore}); response.cookies.set("oauth_transient","",{httpOnly:true,secure:true,sameSite:"strict",path:"/api/auth/riot",maxAge:0}); return response; } catch { return error(400,"authentication failed"); } }
