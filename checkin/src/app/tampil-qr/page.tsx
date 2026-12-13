import { isStaff } from "@/lib/auth";
import StaffLogin from "@/components/StaffLogin";
import { gateQr } from "./actions";
import GateScreen from "./GateScreen";

export const dynamic = "force-dynamic";
export const metadata = { title: "QR Masuk - Grow Youth", robots: { index: false } };

export default async function Page() {
  if (!(await isStaff())) return <StaffLogin />;
  return <GateScreen initial={(await gateQr()) ?? ""} />;
}
