import Link from "next/link";

import { Badge } from "@repo/ui/badge";
import { Button } from "@repo/ui/button";
import { Plus } from "@repo/ui/icons";

import { getDaftarBukuAdmin } from "../actions/buku";
import TombolHapusBuku from "../components/TombolHapusBuku";

const rupiah = (nilai: number) => `Rp ${nilai.toLocaleString("id-ID")}`;

export async function BukuContainer() {
  const bukuList = await getDaftarBukuAdmin();

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col justify-between gap-4 border-b-2 border-[#262626] pb-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif text-3xl font-black italic tracking-tight text-white sm:text-4xl">
            Buku Penerbit.
          </h1>
          <p className="mt-1 text-xs text-[#888888]">
            Buku yang tampil di halaman Buku situs publik.
          </p>
        </div>
        <Button asChild className="shadow-[3px_3px_0px_#ffffff]">
          <Link href="/dashboard/konten/buku/tambah">
            <Plus /> Tambah Buku
          </Link>
        </Button>
      </div>

      <div className="overflow-x-auto border-2 border-[#2b2b2b] bg-[#111111] shadow-[4px_4px_0px_#1c1c1c]">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b-2 border-[#2b2b2b] bg-[#161616] text-[11px] uppercase tracking-wider text-[#888888]">
            <tr>
              <th className="px-5 py-3">Judul Buku</th>
              <th className="px-5 py-3">Penulis</th>
              <th className="px-5 py-3">Harga Jual</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {bukuList.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-5 py-16 text-center text-xs text-[#888888]"
                >
                  Belum ada buku. Tambahkan buku pertama lewat tombol di atas.
                </td>
              </tr>
            ) : (
              bukuList.map((buku) => (
                <tr
                  key={buku.id}
                  className="border-b border-[#222222] transition-colors last:border-b-0 hover:bg-[#161616]"
                >
                  <td className="px-5 py-4 font-serif text-lg font-bold text-white">
                    {buku.judul}
                  </td>
                  <td className="px-5 py-4 text-[#cccccc]">{buku.penulis}</td>
                  <td className="whitespace-nowrap px-5 py-4 text-xs leading-relaxed text-[#cccccc]">
                    {buku.hargaSoftCover && (
                      <div>Soft cover: {rupiah(buku.hargaSoftCover)}</div>
                    )}
                    {buku.hargaHardCover && (
                      <div>Hard cover: {rupiah(buku.hargaHardCover)}</div>
                    )}
                    {!buku.hargaSoftCover && !buku.hargaHardCover && "-"}
                  </td>
                  <td className="px-5 py-4">
                    <Badge variant="outline">{buku.status}</Badge>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/dashboard/konten/buku/${buku.id}`}>
                          Edit
                        </Link>
                      </Button>
                      <TombolHapusBuku id={buku.id} judul={buku.judul} />
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
