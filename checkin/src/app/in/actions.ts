"use server";
import { db } from "@/lib/db";
import { gateCodeValid } from "@/lib/gate";
import { recordAttendance } from "@/lib/attendance";

export type SelfResult =
  | { status: "ok" | "dup"; name: string; time: string }
  | { status: "expired" | "unknown" };

/** Jemaat check-in sendiri: butuh token pribadi + kode QR pintu yang masih berlaku. */
export async function selfCheckIn(token: string, k: string): Promise<SelfResult> {
  if (!gateCodeValid(k)) return { status: "expired" };
  if (!/^[\w-]{10,40}$/.test(token)) return { status: "unknown" };
  const { data, error } = await db().from("members").select("id, full_name").eq("token", token).maybeSingle();
  if (error) throw new Error(error.message); // gangguan DB, bukan "tidak ditemukan"
  if (!data) return { status: "unknown" };
  const r = await recordAttendance(data, "self");
  if (r.status === "unknown") return { status: "unknown" };
  return { status: r.status, name: r.name, time: r.time };
}
