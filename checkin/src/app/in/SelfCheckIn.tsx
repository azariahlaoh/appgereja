"use client";
import { useEffect, useState } from "react";
import { selfCheckIn, type SelfResult } from "./actions";

type View = { s: "loading" } | { s: "notoken" } | { s: "done"; r: SelfResult } | { s: "error" };

export default function SelfCheckIn({ k }: { k: string }) {
  const [view, setView] = useState<View>({ s: "loading" });

  useEffect(() => {
    (async () => {
      let token: string | null = null;
      try { token = localStorage.getItem("gy_token"); } catch {}
      if (!token) { setView({ s: "notoken" }); return; }
      try { setView({ s: "done", r: await selfCheckIn(token, k) }); }
      catch { setView({ s: "error" }); }
    })();
  }, [k]);

  if (view.s === "loading") return <p className="py-20 text-center text-[#9aa5b8]">Mencatat kehadiran...</p>;

  if (view.s === "notoken") {
    return (
      <div className="space-y-4 text-center">
        <h1 className="text-2xl font-bold">Selamat datang! 👋</h1>
        <p className="text-sm text-[#9aa5b8]">HP / browser ini belum punya QR Grow Youth.</p>
        <a href={`/daftar?k=${encodeURIComponent(k)}`} className="btn block">Belum daftar? Daftar sekarang</a>
        <a href="/guest" className="btn-ghost block">Saya tamu (cukup nama)</a>
        <p className="text-xs text-[#9aa5b8]">Sudah pernah daftar tapi pakai HP atau browser lain? Minta bantuan staff, mereka bisa kirim ulang QR-mu.</p>
      </div>
    );
  }

  const r = view.s === "done" ? view.r : null;
  const box = "flex min-h-[60dvh] flex-col items-center justify-center gap-3 rounded-2xl p-6 text-center";
  if (r?.status === "ok") {
    return <div className={`${box} bg-green-600`}><div className="text-6xl">✅</div><div className="text-3xl font-bold">{r.name}</div><div>Kehadiranmu tercatat jam {r.time}. Selamat beribadah!</div></div>;
  }
  if (r?.status === "dup") {
    return <div className={`${box} bg-yellow-500 text-black`}><div className="text-6xl">👍</div><div className="text-3xl font-bold">{r.name}</div><div>Kamu sudah check-in jam {r.time}.</div></div>;
  }
  if (r?.status === "expired") {
    return <div className={`${box} bg-red-600`}><div className="text-6xl">⏱️</div><div className="text-2xl font-bold">QR sudah kedaluwarsa</div><div>Scan ulang QR yang ada di layar pintu masuk.</div></div>;
  }
  if (r?.status === "unknown") {
    return (
      <div className={`${box} bg-red-600`}>
        <div className="text-6xl">❓</div>
        <div className="text-2xl font-bold">Akunmu tidak ditemukan</div>
        <div>Minta bantuan staff, atau daftar ulang.</div>
        <a href={`/daftar?k=${encodeURIComponent(k)}`} className="btn mt-2">Daftar</a>
      </div>
    );
  }
  return <div className={`${box} bg-red-600`}><div className="text-6xl">⚠️</div><div className="text-2xl font-bold">Ada gangguan</div><div>Coba scan ulang, atau minta bantuan staff.</div></div>;
}
