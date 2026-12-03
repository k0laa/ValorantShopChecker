"use client";
import { useEffect, useState } from "react";
function csrf() { return document.cookie.split("; ").find((part) => part.startsWith("login_csrf="))?.slice("login_csrf=".length) ?? ""; }
export default function Login() { const [token,setToken]=useState(""); useEffect(()=>setToken(csrf()),[]); return <main><h1>Shop paneli</h1><p className="muted">Önce panel parolanızla erişimi doğrulayın.</p><form action="/api/auth/login" method="post"><input name="csrf" type="hidden" value={token}/><input name="password" type="password" autoComplete="current-password" required aria-label="Panel parolası"/><button disabled={!token}>Panele gir</button></form></main>; }
