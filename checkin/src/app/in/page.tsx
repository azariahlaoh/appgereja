import SelfCheckIn from "./SelfCheckIn";

export const dynamic = "force-dynamic";
export const metadata = { title: "Check-in - Grow Youth", robots: { index: false } };

export default async function InPage({ searchParams }: { searchParams: Promise<{ k?: string }> }) {
  const { k } = await searchParams;
  return <SelfCheckIn k={k ?? ""} />;
}
