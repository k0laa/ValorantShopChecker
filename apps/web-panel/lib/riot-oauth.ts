import { createRemoteJWKSet, jwtVerify } from "jose";
import { randomBytes, createHash } from "node:crypto";
import { safeEqual } from "@/lib/security";

const need = (name: string) => { const value = process.env[name]; if (!value) throw new Error(`${name} is not configured`); return value; };
export const random = () => randomBytes(32).toString("base64url");
export const challenge = (verifier: string) => createHash("sha256").update(verifier).digest("base64url");
export function authorizationUrl(state: string, nonce: string, verifier: string) { const url = new URL(need("RIOT_OAUTH_AUTHORIZATION_ENDPOINT")); url.search = new URLSearchParams({ response_type: "code", client_id: need("RIOT_OAUTH_CLIENT_ID"), redirect_uri: need("RIOT_OAUTH_REDIRECT_URI"), scope: "openid", state, nonce, code_challenge: challenge(verifier), code_challenge_method: "S256" }).toString(); return url; }
export async function exchange(code: string, state: { nonce: string; verifier: string }) {
  const body = new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: need("RIOT_OAUTH_REDIRECT_URI"), client_id: need("RIOT_OAUTH_CLIENT_ID"), code_verifier: state.verifier });
  const response = await fetch(need("RIOT_OAUTH_TOKEN_ENDPOINT"), { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body, cache: "no-store" });
  if (!response.ok) throw new Error("token exchange failed");
  const tokens = await response.json() as { access_token?: string; id_token?: string };
  if (!tokens.access_token || !tokens.id_token) throw new Error("incomplete token response");
  const jwks = createRemoteJWKSet(new URL(need("RIOT_OAUTH_JWKS_URI")));
  const verified = await jwtVerify(tokens.id_token, jwks, { issuer: need("RIOT_OIDC_ISSUER"), audience: need("RIOT_OAUTH_CLIENT_ID") });
  if (typeof verified.payload.sub !== "string" || !safeEqual(String(verified.payload.nonce ?? ""), state.nonce)) throw new Error("invalid identity token");
  return { sub: verified.payload.sub, accessToken: tokens.access_token };
}
