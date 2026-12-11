export const EVENT_TITLE = "🏀 Basket 11 Dec";
export const TARGET = 15;

// Saklar reschedule: true = banner "di-reschedule" + tombol daftar dinonaktifkan.
// Kalau jadwal baru sudah ada: isi EVENT_* di bawah, lalu set false.
export const RESCHEDULED = true;
export const RESCHEDULE_NOTE =
  "Basket 11 Des di-reschedule. Pendaftaran belum dibuka, jadwal baru akan diumumkan.";

// Tanggal event (WIB) untuk hitung mundur.
export const EVENT_DATE = "2026-12-11"; // YYYY-MM-DD
export const EVENT_END_HOUR = 20; // setelah jam ini (WIB) dianggap selesai

export const EVENT_INFO = {
  when: "Jumat, 11 Des · 18.00 – 20.00",
  place: "Raffles Pondok Indah Court D (Outdoor)",
  mapsUrl: "https://maps.app.goo.gl/mCPbtaG3ZgazuYBC6",
};

export const CATEGORIES = ["Youth", "College", "Cool", "Belum bergabung"] as const;
export type Category = (typeof CATEGORIES)[number];

export const DETAIL_FIELD: Record<Category, { label: string; placeholder: string } | null> = {
  Youth: { label: "Huddle kelas berapa?", placeholder: "Huddle 10M" },
  College: { label: "Huddle apa?", placeholder: "TEH, SSM" },
  Cool: { label: "Cool apa?", placeholder: "Cool PIM 5" },
  "Belum bergabung": null,
};

// Titik + label kategori (selaras emoji di form: biru/oranye/ungu).
export const CATEGORY_STYLE: Record<Category, string> = {
  Youth: "bg-sky-400 text-sky-300",
  College: "bg-orange-400 text-orange-300",
  Cool: "bg-fuchsia-400 text-fuchsia-300",
  "Belum bergabung": "bg-lime-300 text-lime-200",
};

// Logo komunitas (public/logo). Belum bergabung tidak punya logo.
export const CATEGORY_LOGO: Record<Category, string | null> = {
  Youth: "/logo/youth.png",
  College: "/logo/college.png",
  Cool: "/logo/cool.png",
  "Belum bergabung": null,
};

export const FORM_URL = "https://forms.gle/QVXyevGCEmLtinJC7";
export const SHEET_ID = "1b8fnhTWUVfL5AmsxZLdu9mQs-0z9-p3dSWbN84MgYVo";
export const SHEET_NAME = "Form Responses 1";
