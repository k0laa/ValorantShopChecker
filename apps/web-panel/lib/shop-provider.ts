import { z } from "zod";

const Shop = z.object({ offers: z.array(z.object({ id: z.string(), name: z.string(), price: z.number().nonnegative(), imageUrl: z.string().url().optional() })), expiresAt: z.string().datetime().optional() });
export type Shop = z.infer<typeof Shop>;
export async function getShop(accessToken: string): Promise<Shop> {
  const url = process.env.SHOP_PROVIDER_URL; const secret = process.env.SHOP_PROVIDER_SHARED_SECRET;
  if (!url || !secret) throw new Error("shop provider unavailable");
  const response = await fetch(url, { method: "POST", headers: { authorization: `Bearer ${accessToken}`, "x-provider-secret": secret, "content-type": "application/json" }, body: "{}", cache: "no-store" });
  if (!response.ok) throw new Error("shop provider failed");
  return Shop.parse(await response.json());
}
