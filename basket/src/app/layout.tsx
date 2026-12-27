import type { Metadata, Viewport } from "next";
import { EVENT_INFO, EVENT_TITLE, RESCHEDULED, RESCHEDULE_NOTE } from "@/config";
import "@fontsource/jersey-10/400.css";
import "@fontsource/roboto/400.css";
import "@fontsource/roboto/500.css";
import "@fontsource/roboto/700.css";
import "./globals.css";

const TITLE = RESCHEDULED ? "🏀 Basket — Di-reschedule" : EVENT_TITLE;
const DESCRIPTION = RESCHEDULED
  ? RESCHEDULE_NOTE
  : `${EVENT_INFO.when} · ${EVENT_INFO.place}. Lihat siapa yang sudah daftar dan daftar sekarang.`;

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: "/bg/1.jpg", width: 640, height: 520 }],
    locale: "id_ID",
    type: "website",
  },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0078d7" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}
