import { NextRequest, NextResponse } from "next/server";
import { setSession } from "@/lib/session";
import { verifyPanelPassword } from "@/lib/password";
import { error, noStore, sameOrigin } from "@/lib/security";
export async function POST(request: NextRequest) { if (!sameOrigin(request)) return error(403,"forbidden"); const data = await request.formData(); const password = data.get("password"); if (typeof password !== "string" || !verifyPanelPassword(password)) return NextResponse.redirect(new URL("/login?error=1", request.url), { status:303, headers:noStore }); await setSession({panel:true}); return NextResponse.redirect(new URL("/shop",request.url), {status:303,headers:noStore}); }
