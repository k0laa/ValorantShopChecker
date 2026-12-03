import { NextRequest, NextResponse } from "next/server";
import { EncryptJWT } from "jose";
import { authorizationUrl, random } from "@/lib/riot-oauth";
import { readSession } from "@/lib/session";
import { error, noStore } from "@/lib/security";
const key=()=>new TextEncoder().encode(process.env.OAUTH_TRANSIENT_SECRET || "");
export async function GET(request: NextRequest) { if (!(await readSession())?.panel) return error(401,"unauthorized"); if ((process.env.OAUTH_TRANSIENT_SECRET?.length ?? 0) < 32) return error(503,"oauth unavailable"); const state=random(),nonce=random(),verifier=random(); const transient=await new EncryptJWT({state,nonce,verifier}).setProtectedHeader({alg:"dir",enc:"A256GCM"}).setExpirationTime("10m").encrypt(key()); const response=NextResponse.redirect(authorizationUrl(state,nonce,verifier),{headers:noStore}); response.cookies.set("oauth_transient",transient,{httpOnly:true,secure:true,sameSite:"lax",path:"/api/auth/riot",maxAge:600}); return response; }
