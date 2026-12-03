import { NextRequest, NextResponse } from "next/server";
import { getShop } from "@/lib/shop-provider";
import { readSession } from "@/lib/session";
import { allowRate, error, noStore } from "@/lib/security";
export async function GET(request: NextRequest) { if (!allowRate(request)) return error(429,"too many requests"); const session=await readSession(); if (!session?.providerAccessToken) return error(401,"riot connection required"); try { return NextResponse.json(await getShop(session.providerAccessToken),{headers:noStore}); } catch { return error(503,"shop unavailable"); } }
