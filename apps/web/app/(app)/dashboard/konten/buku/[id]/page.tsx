import { notFound } from "next/navigation";

import { getBukuById } from "@/features/content/actions/buku";
import { BukuForm } from "@/features/content/components/BukuForm";

export default async function EditBukuPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const buku = await getBukuById(id);

  if (!buku) notFound();

  return <BukuForm buku={buku} />;
}
