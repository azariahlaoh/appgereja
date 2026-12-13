"use client";
import { useEffect, useState } from "react";
import { gateQr } from "./actions";

export default function GateScreen({ initial }: { initial: string }) {
  const [src, setSrc] = useState(initial);

  // QR berganti tiap 5 menit di server; ambil yang baru tiap 60 detik.
  useEffect(() => {
    const id = setInterval(async () => {
      try { const n = await gateQr(); if (n) setSrc(n); } catch {}
    }, 60_000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="space-y-4 text-center">
      <h1 className="text-2xl font-bold">Scan untuk check-in 📲</h1>
      <p className="text-sm text-[#9aa5b8]">Buka kamera HP, arahkan ke QR ini. Kehadiran langsung tercatat.</p>
      <div className="rounded-2xl bg-white p-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {src ? <img src={src} alt="QR check-in" className="mx-auto w-full" /> : <p className="p-10 text-black">Sesi habis, muat ulang.</p>}
      </div>
      <p className="text-xs text-[#9aa5b8]">QR ini berganti otomatis tiap beberapa menit, jadi foto lama tidak berlaku. Biarkan halaman ini tetap terbuka di layar pintu masuk.</p>
      <a href="/scan" className="btn-ghost block">Kembali ke Scan</a>
    </div>
  );
}
