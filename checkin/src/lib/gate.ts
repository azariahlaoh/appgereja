import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { headers } from "next/headers";

// Kode "gerbang" untuk check-in mandiri: berganti tiap 5 menit, valid untuk
// jendela sekarang + sebelumnya (jadi 5-10 menit). Foto QR yang dibagikan
// ke orang yang tidak hadir cepat kedaluwarsa.
const WINDOW_MS = 5 * 60 * 1000;

function codeFor(win: number) {
  const secret = `${process.env.STAFF_PIN ?? ""}|${process.env.SUPABASE_SERVICE_ROLE_KEY ?? ""}`;
  return createHmac("sha256", secret).update(`gate:${win}`).digest("hex").slice(0, 20);
}

export function currentGateCode() {
  return codeFor(Math.floor(Date.now() / WINDOW_MS));
}

export function gateCodeValid(k: string | null | undefined): boolean {
  if (!k || !process.env.STAFF_PIN || !/^[0-9a-f]{20}$/.test(k)) return false;
  const win = Math.floor(Date.now() / WINDOW_MS);
  return [win, win - 1].some((w) => {
    const a = Buffer.from(codeFor(w)), b = Buffer.from(k);
    return a.length === b.length && timingSafeEqual(a, b);
  });
}

/** Alamat situs untuk isi QR: SITE_URL kalau ada, kalau tidak dari request. */
export async function siteOrigin(): Promise<string> {
  const env = (process.env.SITE_URL ?? process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/$/, "");
  if (env && !env.includes("example.com")) return env;
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}
