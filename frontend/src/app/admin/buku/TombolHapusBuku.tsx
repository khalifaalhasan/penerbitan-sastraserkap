"use client"; // 👈 Ini kunci utamanya agar bisa pakai onClick dan confirm()

import { hapusBuku } from "@/app/actions/buku";

export default function TombolHapusBuku({ id }: { id: string }) {
  const handleHapus = async () => {
    if (window.confirm("Yakin ingin menghapus buku ini?")) {
      await hapusBuku(id);
    }
  };

  return (
    <button
      onClick={handleHapus}
      className="bg-[#ff3333] text-white font-mono font-bold uppercase text-[0.7rem] px-[10px] py-[6px] border-[2px] border-[#111] hover:bg-white hover:text-[#ff3333] cursor-pointer"
    >
      Hapus
    </button>
  );
}