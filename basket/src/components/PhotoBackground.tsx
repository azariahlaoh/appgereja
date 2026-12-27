// Dua kolom foto di belakang konten: kiri scroll naik, kanan scroll turun.
// Loop mulus: tiap kolom berisi 2 salinan identik, animasi geser -50%.
const LEFT = [1, 3, 5];
const RIGHT = [2, 4, 6];

function Column({ ids, dir }: { ids: number[]; dir: "up" | "down" }) {
  // Ulang 3x per salinan supaya satu salinan selalu lebih tinggi dari layar.
  const copy = [...ids, ...ids, ...ids];
  return (
    <div className="overflow-hidden">
      <div className={dir === "up" ? "bg-scroll-up" : "bg-scroll-down"}>
        {[0, 1].map((n) => (
          <div key={n} aria-hidden={n === 1} className="flex flex-col gap-3 pb-3">
            {copy.map((id, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={i}
                src={`/bg/${id}.jpg`}
                alt=""
                decoding="async"
                className="w-full border-2 border-ink object-cover"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function PhotoBackground() {
  return (
    <>
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#f0f0f0]">
        {/* Bidang foto dimiringkan dalam perspektif 3D */}
        <div className="absolute inset-0" style={{ perspective: "900px", perspectiveOrigin: "50% 40%" }}>
          <div
            className="absolute -inset-x-[22%] -inset-y-[30%] grid grid-cols-2 gap-5 px-3 opacity-[0.9]"
            style={{ transform: "rotateX(22deg) rotateY(-16deg) rotateZ(6deg) scale(1.15)" }}
          >
            <Column ids={LEFT} dir="up" />
            <div className="mt-24">
              <Column ids={RIGHT} dir="down" />
            </div>
          </div>
        </div>
        {/* Grain + garis layar CRT, cuma di latar supaya teks tetap tajam */}
        <div className="grain absolute" />
        <div className="scanlines absolute inset-0" />
      </div>
    </>
  );
}
