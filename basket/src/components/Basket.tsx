"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { CATEGORIES, CATEGORY_LOGO, EVENT_DATE, EVENT_END_HOUR, EVENT_INFO, EVENT_TITLE, FORM_URL, RESCHEDULED, RESCHEDULE_NOTE, TARGET } from "@/config";
import PhotoBackground from "@/components/PhotoBackground";
import type { Peserta } from "@/lib/sheet";

const REFRESH_MS = 30_000;

// Jendela Retro-OS. Tombol di title bar cuma hiasan.
function Window({ title, children, className = "" }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={`window ${className}`}>
      <div className="flex items-center justify-between gap-2 bg-os-blue py-1 pl-2.5 pr-1 text-white">
        <h2 className="truncate font-pixel text-2xl leading-6">{title}</h2>
        <span aria-hidden className="flex shrink-0 gap-1">
          {["M2 9h7", "M2 2.5h7M2 2v7h7V2", "M2 2l7 7M9 2l-7 7"].map((d) => (
            <span key={d} className="bevel grid h-6 w-6 place-items-center bg-face text-ink">
              <svg viewBox="0 0 11 11" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.8" shapeRendering="crispEdges">
                <path d={d} />
              </svg>
            </span>
          ))}
        </span>
      </div>
      {children}
    </section>
  );
}

// Logo College (putih) dan Cool (lavender) digelapkan supaya terbaca di latar terang.
const LOGO_FILTER: Partial<Record<(typeof CATEGORIES)[number], string>> = {
  College: "brightness(0)",
  Cool: "brightness(0.45) saturate(1.8)",
};

function Logo({ c, size }: { c: (typeof CATEGORIES)[number]; size: number }) {
  const src = CATEGORY_LOGO[c];
  if (!src) {
    // Belum bergabung: bullet point polos
    return (
      <span className="grid shrink-0 place-items-center" style={{ width: size, height: size }}>
        <span className="h-2 w-2 bg-ink" />
      </span>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" width={size} height={size} className="shrink-0 object-contain" style={{ width: size, height: size, filter: LOGO_FILTER[c] }} />;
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

      <main className="mx-auto w-full max-w-md space-y-8 px-4 pb-36 pt-24">
        <Window title="Basket Registration">
          <div className="px-3 pb-4 pt-3">
            <h1 className={`whitespace-nowrap font-pixel uppercase leading-[0.6] ${RESCHEDULED ? "text-[min(calc((100vw-4rem)*0.245),5.9rem)]" : "text-[min(calc((100vw-4rem)*0.41),9.8rem)]"}`}>
              {head}
              <br />
              <span className="text-os-blue">{date}</span>
            </h1>

            {RESCHEDULED ? (
              <div role="status" className="sunken mt-5 px-3 py-3">
                <p className="font-pixel text-3xl leading-7 text-os-red">Di-reschedule</p>
                <p className="mt-1 leading-snug">{RESCHEDULE_NOTE}</p>
              </div>
            ) : (
              <div className="mt-5 flex items-end justify-between gap-3">
                <div className="min-w-0 leading-snug">
                  <p className="font-medium">{EVENT_INFO.when}</p>
                  <a
                    href={EVENT_INFO.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-block text-balance text-[#005a9e] underline underline-offset-2"
                  >
                    {EVENT_INFO.place}
                  </a>
                </div>
                {countdown && (
                  <span className="bevel shrink-0 bg-os-red px-2.5 py-1 font-pixel text-2xl leading-6 text-white">
                    {countdown}
                  </span>
                )}
              </div>
            )}
          </div>
        </Window>

        {!RESCHEDULED && (
          <>
            <Window title="Slot pemain">
              <div className="px-3 pb-3 pt-4">
                <p className="flex items-end gap-3 font-pixel">
                  <span className="text-[8.5rem] leading-[0.6] tabular-nums">{count ?? "–"}</span>
                  <span className="text-4xl leading-[0.75]">/ {TARGET} minimal</span>
                </p>

                <div className="sunken mt-5 grid gap-[3px] p-[5px]" style={{ gridTemplateColumns: `repeat(${TARGET}, minmax(0, 1fr))` }}>
                  {Array.from({ length: TARGET }, (_, i) => (
                    <span key={i} className={`h-5 ${i < (count ?? 0) ? "bg-os-blue" : ""}`} />
                  ))}
                </div>

                {count !== null && (
                  <p className="mt-3 text-lg font-bold leading-snug">
                    {reached ? `✅ Minimal ${TARGET} tercapai, jadi jalan!` : `Kurang ${TARGET - count} orang lagi biar jalan`}
                  </p>
                )}

                {perCategory.length > 0 && (
                  <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[15px]">
                    {perCategory.map(({ c, n }) => (
                      <span key={c} className="flex items-center gap-1.5">
                        <Logo c={c} size={20} />
                        {c} <b>{n}</b>
                      </span>
                    ))}
                  </p>
                )}

                <a
                  href={FORM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="button bevel mt-4 block py-3.5 text-center font-pixel text-[2.1rem] leading-7"
                >
                  Daftar sekarang
                </a>
              </div>
            </Window>

            <Window title="Peserta">
              <div className="sunken mt-1">
                {loadError && <p className="px-3 py-3 text-os-red">Gagal memuat daftar. Dicoba lagi otomatis.</p>}
                {rows === null && !loadError && <p className="px-3 py-3">Memuat…</p>}
                {rows?.length === 0 && <p className="px-3 py-3">Belum ada yang daftar.</p>}
                {rows && rows.length > 0 && (
                  <>
                    <div className="grid grid-cols-[2.5rem_1fr_7.75rem] border-b-2 border-ink bg-[#d6d3ce] text-sm font-bold">
                      <span className="py-1.5 text-center">No</span>
                      <span className="border-l border-ink px-2.5 py-1.5">Nama</span>
                      <span className="border-l border-ink px-2.5 py-1.5">Komunitas</span>
                    </div>
                    <ol>
                      {rows.map((r, i) => (
                        <li key={r.id} className="grid grid-cols-[2.5rem_1fr_7.75rem] border-b border-os-gray last:border-b-0">
                          <span className="grid place-items-center font-pixel text-[1.7rem] leading-none tabular-nums text-os-blue">{i + 1}</span>
                          <div className="min-w-0 border-l border-os-gray px-2.5 py-2.5">
                            <p className="break-words text-[17px] font-medium leading-tight">{r.name}</p>
                            {r.detail && <p className="mt-0.5 break-words text-sm leading-snug text-[#555]">{r.detail}</p>}
                          </div>
                          <div className="flex items-center gap-2 border-l border-os-gray px-2.5 py-2.5 text-sm leading-tight">
                            <Logo c={r.category} size={24} />
                            {r.category}
                          </div>
                        </li>
                      ))}
                    </ol>
                  </>
                )}
              </div>
            </Window>
          </>
        )}
      </main>
    </>
  );
}
