import Link from "next/link";
import { getDaftarBukuAdmin } from "@/app/actions/buku";
import TombolHapusBuku from "./TombolHapusBuku";

// 👇 INI SANGAT WAJIB AGAR DATA ADMIN TIDAK GAIB & SELALU REAL-TIME
export const dynamic = "force-dynamic";

export default async function DaftarBukuAdminPage() {
  const bukuList = await getDaftarBukuAdmin();

  return (
    <div className="p-[20px] md:p-[40px] font-sans text-[#111] max-w-[1200px] mx-auto">
      <div className="flex justify-between items-end mb-[30px] border-b-[4px] border-[#111] pb-[20px]">
        <div>
          <h1 className="font-serif italic font-black text-[3rem] leading-none mb-[10px]">
            Katalog Buku.
          </h1>
          <p className="font-mono font-bold uppercase tracking-widest text-[#555]">
            Manajemen Penerbitan
          </p>
        </div>
        <Link
          href="/admin/buku/tambah"
          className="bg-[#ccff00] border-[3px] border-[#111] px-[20px] py-[10px] font-mono font-black uppercase text-[#111] shadow-[4px_4px_0px_#111] hover:-translate-y-1 hover:shadow-[6px_6px_0px_#111] transition-all no-underline"
        >
          + Tambah Buku
        </Link>
      </div>

      <div className="bg-white border-[3px] border-[#111] shadow-[8px_8px_0px_#111] overflow-x-auto">
        <table className="w-full text-left font-sans min-w-[900px]">
          <thead className="bg-[#111] text-[#ccff00] font-mono uppercase text-[0.85rem]">
            <tr>
              <th className="p-[15px] border-r-[2px] border-[#333]">
                Judul Buku
              </th>
              <th className="p-[15px] border-r-[2px] border-[#333]">Penulis</th>
              <th className="p-[15px] border-r-[2px] border-[#333] w-[160px]">
                Harga Jual
              </th>
              <th className="p-[15px] border-r-[2px] border-[#333]">Status</th>
              <th className="p-[15px] text-center w-[150px]">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {bukuList.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="p-[30px] text-center font-mono font-bold text-[#777]"
                >
                  [ BELUM ADA BUKU DI KATALOG ]
                </td>
              </tr>
            ) : (
              bukuList.map((buku) => (
                <tr
                  key={buku.id}
                  className="border-b-[2px] border-[#111] hover:bg-[#f4f4f0] transition-colors"
                >
                  <td className="p-[15px] border-r-[2px] border-[#111] font-bold text-[1.1rem]">
                    {buku.judul}
                  </td>
                  <td className="p-[15px] border-r-[2px] border-[#111] font-semibold">
                    {buku.penulis}
                  </td>

                  {/* 👉 AREA HARGA BARU (SC & HC) */}
                  <td className="p-[15px] border-r-[2px] border-[#111] font-mono text-[0.85rem] font-bold leading-tight">
                    {buku.hargaSoftCover && (
                      <div className="text-[#ff3333]">
                        SC: Rp {buku.hargaSoftCover.toLocaleString("id-ID")}
                      </div>
                    )}
                    {buku.hargaHardCover && (
                      <div className="text-[#0066cc] mt-[4px]">
                        HC: Rp {buku.hargaHardCover.toLocaleString("id-ID")}
                      </div>
                    )}
                    {!buku.hargaSoftCover && !buku.hargaHardCover && (
                      <span className="text-[#888]">-</span>
                    )}
                  </td>

                  {/* 👉 AREA STATUS BUKU */}
                  <td className="p-[15px] border-r-[2px] border-[#111] font-mono text-[0.75rem] font-bold uppercase">
                    <span className="bg-[#111] text-[#ccff00] px-[8px] py-[4px]">
                      {buku.status || "Telah Terbit"}
                    </span>
                  </td>

                  <td className="p-[15px] text-center flex justify-center gap-[10px] items-center h-full">
                    <Link
                      href={`/admin/buku/${buku.id}`}
                      className="bg-[#111] text-white font-mono font-bold uppercase text-[0.7rem] px-[10px] py-[6px] border-[2px] border-[#111] hover:bg-white hover:text-[#111]"
                    >
                      Edit
                    </Link>

                    <TombolHapusBuku id={buku.id} />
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
// Deploy final untuk fitur katalog buku
