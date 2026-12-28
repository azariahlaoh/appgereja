"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CATEGORIES, CLOSED, CLOSED_NOTE, CATEGORY_LOGO, CATEGORY_STYLE, EVENT_DATE, EVENT_END_HOUR, EVENT_INFO, EVENT_TITLE, FORM_URL, RESCHEDULED, RESCHEDULE_NOTE, TARGET } from "@/config";
import PhotoBackground from "@/components/PhotoBackground";
import type { Peserta } from "@/lib/sheet";

const REFRESH_MS = 30_000;

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 12h15M13 5l7 7-7 7" />
    </svg>
  );
}

function Logo({ c, size }: { c: (typeof CATEGORIES)[number]; size: number }) {
  const src = CATEGORY_LOGO[c];
  if (!src) {
    // Belum bergabung: bullet point polos
    return (
      <span className="grid shrink-0 place-items-center" style={{ width: size, height: size }}>
        <span className="h-2 w-2 rounded-full bg-lime-300 shadow-[0_0_8px_rgba(190,242,100,0.8)]" />
      </span>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" width={size} height={size} className="shrink-0 object-contain" style={{ width: size, height: size }} />;
}

// Garis bintang di bawah judul
function Swoosh() {
  return (
    <svg viewBox="0 0 300 62" className="-mt-1 ml-auto mr-1 block w-[78%] text-lime drop-shadow-[0_0_14px_rgba(212,255,31,0.5)]" fill="currentColor" aria-hidden>
      <path d="M0 21C90 17 170 18 232 22C243 19 248 12 253 0C257 14 262 21 300 26C264 30 256 38 249 62C245 42 240 34 226 31C160 25 80 23 0 21Z" />
    </svg>
  );
}

// Label hitung mundur berdasarkan tanggal & jam di WIB (Asia/Jakarta).
function countdownLabel(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)!.value;
  const today = Date.UTC(+get("year"), +get("month") - 1, +get("day"));
  const [y, m, d] = EVENT_DATE.split("-").map(Number);
  const days = Math.round((Date.UTC(y, m - 1, d) - today) / 86_400_000);
  if (days > 1) return `${days} hari lagi`;
  if (days === 1) return "Besok!";
  if (days === 0) return +get("hour") >= EVENT_END_HOUR ? "Sudah selesai" : "Hari ini!";
  return "Sudah selesai";
}

export default function Basket() {
  const [countdown, setCountdown] = useState<string | null>(null);
  useEffect(() => {
    // Dihitung di browser supaya tidak basi pada halaman yang di-prerender.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCountdown(countdownLabel());
    const t = setInterval(() => setCountdown(countdownLabel()), 60_000);
    return () => clearInterval(t);
  }, []);

  const [rows, setRows] = useState<Peserta[] | null>(null);
  const [loadError, setLoadError] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/peserta");
      if (!res.ok) throw new Error();
      setRows(await res.json());
      setLoadError(false);
    } catch {
      setLoadError(true);
    }
  }, []);

  useEffect(() => {
    if (RESCHEDULED) return; // tidak ada data yang ditampilkan
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    const t = setInterval(load, REFRESH_MS);
    return () => clearInterval(t);
  }, [load]);

  const count = rows?.length ?? null;
  const reached = (count ?? 0) >= TARGET;

  const perCategory = useMemo(
    () =>
      CATEGORIES.map((c) => ({ c, n: rows?.filter((r) => r.category === c).length ?? 0 })).filter(
        (x) => x.n > 0,
      ),
    [rows],
  );

  const emoji = EVENT_TITLE.match(/^\p{Extended_Pictographic}/u)?.[0] ?? "";
  const words = EVENT_TITLE.replace(emoji, "").trim().split(" ");
  const head = RESCHEDULED ? "Basket" : words.slice(0, -2).join(" ");
  const date = RESCHEDULED ? "Reschedule" : words.slice(-2).join(" ");

  return (
    <>
      <PhotoBackground />

      <main className={`mx-auto w-full max-w-md px-5 pt-6 ${CLOSED ? "pb-14" : "pb-36"}`}>
        <p className="flex items-center justify-between text-[15px] font-semibold text-neutral-200">
          <span>{emoji} Basket Registration</span>
          {!RESCHEDULED && (
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-lime shadow-[0_0_10px_2px_rgba(212,255,31,0.8)]" />
              Live
            </span>
          )}
        </p>

        <h1
          className={`-ml-1 mt-4 whitespace-nowrap font-display font-extrabold uppercase italic leading-[0.78] tracking-[-0.03em] ${
            RESCHEDULED ? "text-[min(calc((100vw-2.5rem)*0.235),6rem)]" : "text-[min(calc((100vw-2.5rem)*0.385),9.8rem)]"
          }`}
        >
          {head}
          <br />
          <span className="glow-text text-lime">{date}</span>
        </h1>
        <Swoosh />

        {/* Jadwal & lokasi (atau banner reschedule) */}
        {RESCHEDULED ? (
          <div
            role="status"
            className="mt-5 rounded-2xl border border-amber-300/40 bg-amber-300/10 px-4 py-3.5 text-amber-100 backdrop-blur-md"
          >
            <p className="flex items-center gap-2 font-display text-xl font-extrabold uppercase tracking-wide text-amber-300">
              <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <rect x="3" y="4.5" width="18" height="16" rx="3" />
                <path d="M3 9.5h18M8 3v3M16 3v3" />
              </svg>
              Di-reschedule
            </p>
            <p className="mt-1 text-[15px] leading-snug">{RESCHEDULE_NOTE}</p>
          </div>
        ) : (
        <div className="mt-3 space-y-1.5 text-base font-medium text-white">
          <p className="flex items-center gap-2">
            <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-lime" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
            {EVENT_INFO.when}
            {countdown && (
              <span className="ml-auto shrink-0 -skew-x-12 bg-lime px-3 py-0.5 font-display text-lg font-extrabold uppercase italic leading-6 text-black">
                {countdown}
              </span>
            )}
          </p>
          <a
            href={EVENT_INFO.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 underline decoration-white/30 underline-offset-4 active:opacity-70"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-lime" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" />
              <circle cx="12" cy="10" r="2.5" />
            </svg>
            {EVENT_INFO.place}
          </a>
        </div>

        )}

        {!RESCHEDULED && (
          <>
          {CLOSED && (
            <div role="status" className="mt-6 rounded-2xl bg-lime px-5 py-4 text-black shadow-[0_8px_36px_-6px_rgba(212,255,31,0.5)]">
              <p className="font-display text-[2.1rem] font-extrabold uppercase italic leading-none">Pendaftaran closed</p>
              <p className="mt-2 text-base font-semibold leading-snug">{CLOSED_NOTE}</p>
            </div>
          )}

          {/* Counter */}
          <section className="glass mt-6 rounded-2xl p-5">
            <div className="flex items-end gap-3">
              <span className={`font-display text-[8.5rem] font-extrabold italic leading-[0.78] tracking-[-0.03em] tabular-nums ${reached ? "glow-text text-lime" : ""}`}>
                {count ?? "–"}
              </span>
              <span className="pb-1 font-display text-3xl font-extrabold uppercase italic leading-[0.9] text-neutral-300">
                / {TARGET}
                <br />
                minimal
              </span>
            </div>

            <div className="mt-5 grid gap-1" style={{ gridTemplateColumns: `repeat(${TARGET}, minmax(0, 1fr))` }}>
              {Array.from({ length: TARGET }, (_, i) => (
                <span
                  key={i}
                  className={`h-8 ${
                    i < (count ?? 0)
                      ? "slot-in bg-lime shadow-[0_0_12px_rgba(212,255,31,0.45)]"
                      : "bg-white/10"
                  }`}
                  style={{ transform: "skewX(-14deg)", animationDelay: `${i * 45}ms` }}
                />
              ))}
            </div>

            {count !== null && (
              <p className={`mt-4 text-balance font-display text-[1.55rem] font-extrabold uppercase italic leading-none ${reached ? "text-lime" : "text-white"}`}>
                {reached ? `✅ Minimal ${TARGET} tercapai, jadi jalan!` : `Kurang ${TARGET - count} orang lagi biar jalan`}
              </p>
            )}

            {perCategory.length > 0 && (
              <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-neutral-300">
                {perCategory.map(({ c, n }) => (
                  <span key={c} className="flex items-center gap-1.5">
                    <Logo c={c} size={20} />
                    {c} <b className="font-semibold text-white">{n}</b>
                  </span>
                ))}
              </p>
            )}
          </section>

          </>
        )}

        {/* List: disembunyikan saat reschedule */}
        {!RESCHEDULED && (
          <section className="mt-9">
            <h2 className="mb-2 font-display text-[2.6rem] font-extrabold uppercase italic leading-none tracking-[-0.02em]">
              Peserta
            </h2>
            {loadError && <p className="mb-3 px-1 text-sm text-red-400">Gagal memuat daftar. Dicoba lagi otomatis.</p>}
            {rows === null && !loadError && <p className="px-1 text-sm text-neutral-500">Memuat…</p>}
            {rows && (
              <div className="glass overflow-hidden rounded-2xl">
                {/* Header kolom */}
                <div className="grid grid-cols-[2.5rem_1fr_8.5rem] max-[359px]:grid-cols-[2rem_1fr_7.1rem] bg-white/[0.07] text-[13px] font-semibold text-neutral-300">
                  <span className="px-2 py-2 text-center">No</span>
                  <span className="border-l border-white/10 px-3 py-2">Nama</span>
                  <span className="border-l border-white/10 px-3 py-2">Komunitas</span>
                </div>
                <ol>
                  {rows.map((r, i) => (
                    <li key={r.id} className="grid grid-cols-[2.5rem_1fr_8.5rem] max-[359px]:grid-cols-[2rem_1fr_7.1rem] border-t border-white/10">
                      <span className="flex items-center justify-center px-2 py-3 font-display text-[1.7rem] font-extrabold italic leading-none tabular-nums text-lime">
                        {i + 1}
                      </span>
                      <div className="flex min-w-0 flex-col justify-center border-l border-white/10 px-3 py-3 max-[359px]:px-2">
                        <p className="break-words font-serif text-[1.45rem] italic leading-[1.05] tracking-[0.005em]">{r.name}</p>
                        {r.detail && <p className="mt-0.5 break-words text-sm leading-snug text-neutral-300">{r.detail}</p>}
                      </div>
                      <div className="flex items-center gap-2 border-l border-white/10 px-3 py-3 max-[359px]:gap-1.5 max-[359px]:px-2">
                        <Logo c={r.category} size={26} />
                        <span className={`font-display text-[0.95rem] font-semibold uppercase leading-[1.05] tracking-wide ${CATEGORY_STYLE[r.category].split(" ")[1]}`}>
                          {r.category}
                        </span>
                      </div>
                    </li>
                  ))}
                  {/* Slot kosong berikutnya, langsung ke form */}
                  {!CLOSED && (
                  <li className="border-t border-white/10">
                    <a href={FORM_URL} target="_blank" rel="noopener noreferrer" className="grid grid-cols-[2.5rem_1fr_auto] max-[359px]:grid-cols-[2rem_1fr_auto] items-center bg-lime/10 active:bg-lime/20">
                      <span className="py-4 text-center font-display text-[1.7rem] font-extrabold italic leading-none tabular-nums text-lime/60">
                        {rows.length + 1}
                      </span>
                      <span className="border-l border-white/10 px-3 py-4 font-serif text-[1.6rem] italic leading-[1.05] text-lime">
                        {rows.length === 0 ? "Jadi yang pertama" : "Nama lo di sini"}
                      </span>
                      <span className="pr-4 text-lime">
                        <Arrow />
                      </span>
                    </a>
                  </li>
                  )}
                </ol>
              </div>
            )}
          </section>
        )}
      </main>

      {/* Tombol daftar selalu kelihatan di bawah layar */}
      {!RESCHEDULED && !CLOSED && (
        <div className="fixed inset-x-0 bottom-0 z-10 bg-gradient-to-t from-[#05060a] via-[#05060a]/80 to-transparent px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-10">
          <a
            href={FORM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mx-auto flex max-w-[25.5rem] items-center justify-between rounded-2xl bg-lime px-5 py-4 font-display text-[1.75rem] font-extrabold uppercase italic leading-none text-black shadow-[0_8px_36px_-6px_rgba(212,255,31,0.5)] active:opacity-80"
          >
            Daftar sekarang
            <Arrow />
          </a>
        </div>
      )}
    </>
  );
}
