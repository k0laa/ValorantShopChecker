"use client";

import { useState } from "react";

type Shop = { offers: Array<{ id: string; name: string; price: number; imageUrl?: string }>; expiresAt?: string };

export function ShopClient() {
  const [shop, setShop] = useState<Shop | null>(null);
  const [message, setMessage] = useState("");
  async function load() {
    setMessage("Mağaza yükleniyor…");
    const response = await fetch("/api/shop", { cache: "no-store" });
    if (!response.ok) { setMessage("Mağaza şu anda kullanılamıyor."); return; }
    setShop(await response.json() as Shop); setMessage("");
  }
  return <section>
    <button onClick={load}>Shop’u getir</button>
    {message && <p className="muted" role="status">{message}</p>}
    {shop?.expiresAt && <p className="muted">Yenilenme: {new Date(shop.expiresAt).toLocaleString("tr-TR")}</p>}
    <div className="offers">{shop?.offers.map((offer) => <article className="offer" key={offer.id}>{offer.imageUrl && <img src={offer.imageUrl} alt="" width="80" height="80" />}<strong>{offer.name}</strong><span>{offer.price} VP</span></article>)}</div>
  </section>;
}
