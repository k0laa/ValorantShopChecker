import { NextRequest, NextResponse } from "next/server";
import { clearSession } from "@/lib/session";
import { error, noStore, sameOrigin } from "@/lib/security";
export async function POST(request: NextRequest) { if (!sameOrigin(request)) return error(403,"forbidden"); await clearSession(); return NextResponse.redirect(new URL("/login",request.url),{status:303,headers:noStore}); }
