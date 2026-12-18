"use client";

import { useTransition } from "react";

import { Button } from "@repo/ui/button";

import { hapusBuku } from "../actions/buku";

export default function TombolHapusBuku({
  id,
  judul,
}: {
  id: string;
  judul: string;
}) {
  const [isPending, startTransition] = useTransition();

  const handleHapus = () => {
    if (!window.confirm(`Yakin ingin menghapus buku "${judul}"?`)) return;

    startTransition(async () => {
      const result = await hapusBuku(id);
      if (!result.success) alert(result.message);
    });
  };

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={isPending}
      onClick={handleHapus}
      className="text-[#ff5555] hover:border-[#ff5555] hover:text-[#ff7777]"
    >
      {isPending ? "Menghapus..." : "Hapus"}
    </Button>
  );
}
