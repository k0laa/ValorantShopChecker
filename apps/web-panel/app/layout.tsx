import type { Metadata } from "next";
import "./styles.css";
export const metadata: Metadata = { title: "Valorant Shop", robots: { index: false, follow: false }, referrer: "no-referrer" };
export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="tr"><body>{children}</body></html>; }
