import DaftarForm from "./DaftarForm";

export default async function DaftarPage({ searchParams }: { searchParams: Promise<{ k?: string }> }) {
  const { k } = await searchParams;
  return <DaftarForm k={k ?? ""} />;
}
