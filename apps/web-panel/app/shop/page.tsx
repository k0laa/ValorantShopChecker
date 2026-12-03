import { redirect } from "next/navigation";
import { readSession } from "@/lib/session";
import { ShopClient } from "./shop-client";
export default async function Shop() { const s = await readSession(); if (!s?.panel) redirect("/login"); return <main><h1>Valorant Shop</h1>{s.riotSub ? <><p className="muted">Hesap bağlandı. Mağaza verisi bu oturum için görüntülenir.</p><ShopClient /></> : <><p className="muted">Riot hesabınız yalnız Riot’un yetkili giriş sayfasında doğrulanır.</p><a className="button" href="/api/auth/riot/start">Riot ile bağlan</a></>}<form action="/api/auth/logout" method="post" style={{marginTop:"1rem"}}><button>Çıkış</button></form></main>; }
