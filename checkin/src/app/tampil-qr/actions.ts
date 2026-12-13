"use server";
import QRCode from "qrcode";
import { isStaff } from "@/lib/auth";
import { currentGateCode, siteOrigin } from "@/lib/gate";

/** Data URL QR pintu masuk yang berlaku sekarang. Hanya staff. */
export async function gateQr(): Promise<string | null> {
  if (!(await isStaff())) return null;
  const url = `${await siteOrigin()}/in?k=${currentGateCode()}`;
  return QRCode.toDataURL(url, { width: 900, margin: 2, errorCorrectionLevel: "M" });
}
