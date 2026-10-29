import Link from "next/link";
import { getBukuById, editBuku } from "@/app/actions/buku";
import { notFound } from "next/navigation";
import SubmitButton from "@/components/admin/SubmitButton"; // 👈 IMPORT KOMPONEN TOMBOL ANTI DOUBLE-CLICK

export default async function EditBukuPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const buku = await getBukuById(resolvedParams.id);

  if (!buku) notFound();

  // Ikat ID buku ke dalam Server Action
  const updateBukuWithId = editBuku.bind(null, buku.id);

  return (
    <div className="p-[20px] md:p-[40px] font-sans text-[#111] max-w-[900px] mx-auto">
      <div className="mb-[30px]">
        <Link href="/admin/buku" className="font-mono font-bold uppercase text-[0.85rem] bg-[#111] text-[#ccff00] px-[15px] py-[8px] border-[2px] border-[#111] shadow-[3px_3px_0px_#111] hover:-translate-y-1 inline-block no-underline">
          ← Batal & Kembali
        </Link>
      </div>

      <div className="bg-white border-[4px] border-[#111] shadow-[8px_8px_0px_#111] p-[30px] md:p-[40px]">
        <h2 className="font-serif italic font-black text-[2.5rem] mb-[30px] border-b-[3px] border-[#111] pb-[15px]">
          Edit Data Buku.
        </h2>

        <form action={updateBukuWithId} className="flex flex-col gap-[20px]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-[20px]">
            <div className="flex flex-col gap-[8px]">
              <label className="font-mono font-bold uppercase tracking-wider text-[0.85rem]">Judul Buku *</label>
              <input type="text" name="judul" defaultValue={buku.judul ?? ""} required className="p-[12px] border-[3px] border-[#111] bg-[#f4f4f0]" />
            </div>
            <div className="flex flex-col gap-[8px]">
              <label className="font-mono font-bold uppercase tracking-wider text-[0.85rem]">Nama Penulis *</label>
              <input type="text" name="penulis" defaultValue={buku.penulis ?? ""} required className="p-[12px] border-[3px] border-[#111] bg-[#f4f4f0]" />
            </div>
          </div>

          <div className="flex flex-col gap-[8px]">
            <label className="font-mono font-bold uppercase tracking-wider text-[0.85rem]">Slug URL Khusus</label>
            <input type="text" name="slug" defaultValue={buku.slug ?? ""} className="p-[12px] border-[3px] border-[#111] bg-[#f4f4f0]" />
          </div>

          <div className="flex flex-col gap-[8px]">
            <label className="font-mono font-bold uppercase tracking-wider text-[0.85rem]">Sinopsis Singkat</label>
            <textarea name="sinopsis" rows={5} defaultValue={buku.sinopsis ?? ""} className="p-[12px] border-[3px] border-[#111] bg-[#f4f4f0]" />
          </div>

          {/* AREA EDIT GAMBAR SAMPUL */}
          <div className="flex flex-col gap-[10px] p-[15px] border-[3px] border-[#111] bg-[#f4f4f0]">
            <label className="font-mono font-bold uppercase tracking-wider text-[0.85rem]">Gambar Sampul Saat Ini</label>
            
            {/* Input rahasia untuk menyimpan URL lama */}
            <input type="hidden" name="sampulUrlLama" value={buku.sampulUrl ?? ""} />
            
            <div className="flex gap-[20px] items-start">
              {buku.sampulUrl ? (
                <div className="w-[100px] h-[140px] bg-[#222] border-[2px] border-[#111] overflow-hidden shrink-0 relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={buku.sampulUrl} alt="Preview" className="w-full h-full object-cover" />
                </div>
              ) : (
                <div className="w-[100px] h-[140px] bg-[#ddd] border-[2px] border-dashed border-[#111] flex items-center justify-center font-mono text-[0.7rem] text-center shrink-0">TANPA SAMPUL</div>
              )}
              
              <div className="flex flex-col gap-[8px] flex-grow">
                <label className="font-mono font-bold uppercase text-[0.75rem] text-[#ff3333]">Ganti Sampul (Opsional)</label>
                <input 
                  type="file" 
                  name="sampulFile" 
                  accept="image/png, image/jpeg, image/webp"
                  className="p-[8px] border-[2px] border-[#111] bg-white font-sans font-bold text-[0.85rem] w-full file:mr-4 file:py-1 file:px-3 file:rounded-none file:border-[2px] file:border-[#111] file:text-[0.7rem] file:font-mono file:font-bold file:uppercase file:bg-[#111] file:text-[#ccff00] hover:file:bg-[#ccff00] hover:file:text-[#111] file:transition-colors file:cursor-pointer cursor-pointer" 
                />
                <span className="font-mono text-[0.7rem] text-[#666]">Biarkan kosong jika tidak ingin mengubah sampul.</span>
              </div>
            </div>
          </div>

          {/* SPESIFIKASI UMUM & STATUS */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-[20px] bg-[#e6e2d8] p-[20px] border-[3px] border-[#111]">
            <div className="flex flex-col gap-[8px]">
              <label className="font-mono font-bold uppercase text-[0.75rem]">ISBN</label>
              <input type="text" name="isbn" defaultValue={buku.isbn ?? ""} className="p-[10px] border-[2px] border-[#111] font-sans" />
            </div>
            <div className="flex flex-col gap-[8px]">
              <label className="font-mono font-bold uppercase text-[0.75rem]">Tahun Terbit</label>
              <input type="text" name="tahunTerbit" defaultValue={buku.tahunTerbit ?? ""} className="p-[10px] border-[2px] border-[#111] font-sans" />
            </div>
            <div className="flex flex-col gap-[8px]">
              <label className="font-mono font-bold uppercase text-[0.75rem]">Status Buku</label>
              <select name="status" defaultValue={buku.status ?? "Telah Terbit"} className="p-[10px] border-[2px] border-[#111] font-sans font-bold bg-white cursor-pointer focus:outline-none">
                <option value="Telah Terbit">Telah Terbit</option>
                <option value="Pra-pesan">Pra-pesan (Pre-Order)</option>
                <option value="Segera Terbit">Segera Terbit</option>
              </select>
            </div>
          </div>

          {/* AREA HARGA SOFT COVER & HARD COVER */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-[20px] bg-white p-[20px] border-[3px] border-[#111]">
            {/* Soft Cover */}
            <div className="flex flex-col gap-[10px] border-r-0 md:border-r-[2px] md:border-dashed border-[#ccc] md:pr-[20px]">
              <h4 className="font-mono font-black uppercase text-[1rem] border-b-[2px] border-[#111] pb-[5px]">Soft Cover</h4>
              <div className="flex flex-col gap-[5px]">
                <label className="font-mono font-bold uppercase text-[0.7rem] text-[#ff3333]">Harga Coret (Opsional)</label>
                <input type="number" name="hargaAsliSoftCover" defaultValue={buku.hargaAsliSoftCover ?? ""} placeholder="Cth: 85000" className="p-[8px] border-[2px] border-[#111]" />
              </div>
              <div className="flex flex-col gap-[5px]">
                <label className="font-mono font-bold uppercase text-[0.7rem]">Harga Jual Akhir</label>
                <input type="number" name="hargaSoftCover" defaultValue={buku.hargaSoftCover ?? ""} placeholder="Cth: 75000" className="p-[8px] border-[2px] border-[#111]" />
              </div>
            </div>
            {/* Hard Cover */}
            <div className="flex flex-col gap-[10px]">
              <h4 className="font-mono font-black uppercase text-[1rem] border-b-[2px] border-[#111] pb-[5px]">Hard Cover</h4>
              <div className="flex flex-col gap-[5px]">
                <label className="font-mono font-bold uppercase text-[0.7rem] text-[#ff3333]">Harga Coret (Opsional)</label>
                <input type="number" name="hargaAsliHardCover" defaultValue={buku.hargaAsliHardCover ?? ""} placeholder="Cth: 120000" className="p-[8px] border-[2px] border-[#111]" />
              </div>
              <div className="flex flex-col gap-[5px]">
                <label className="font-mono font-bold uppercase text-[0.7rem]">Harga Jual Akhir</label>
                <input type="number" name="hargaHardCover" defaultValue={buku.hargaHardCover ?? ""} placeholder="Cth: 99000" className="p-[8px] border-[2px] border-[#111]" />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-[15px] border-[3px] border-[#111] p-[20px]">
            <h3 className="font-serif font-black italic text-[1.5rem] border-b-[2px] border-[#111] pb-[10px]">Tautan Pembelian</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-[15px]">
              <input type="url" name="linkWhatsapp" defaultValue={buku.linkWhatsapp ?? ""} placeholder="URL WhatsApp" className="p-[10px] border-[2px] border-[#111]" />
              <input type="url" name="linkShopee" defaultValue={buku.linkShopee ?? ""} placeholder="URL Shopee" className="p-[10px] border-[2px] border-[#111]" />
              <input type="url" name="linkTokopedia" defaultValue={buku.linkTokopedia ?? ""} placeholder="URL Tokopedia" className="p-[10px] border-[2px] border-[#111]" />
              <input type="url" name="linkTiktok" defaultValue={buku.linkTiktok ?? ""} placeholder="URL TikTok Shop" className="p-[10px] border-[2px] border-[#111]" />
            </div>
          </div>

          {/* TOMBOL ANTI DOUBLE-CLICK */}
          <SubmitButton />

        </form>
      </div>
    </div>
  );
}