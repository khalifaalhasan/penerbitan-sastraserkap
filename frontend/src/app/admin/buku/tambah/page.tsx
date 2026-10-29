import Link from "next/link";
import { simpanBuku } from "@/app/actions/buku";
import SubmitButton from "@/components/admin/SubmitButton";

export default function TambahBukuPage() {
  return (
    <div className="p-[20px] md:p-[40px] font-sans text-[#111] max-w-[900px] mx-auto">
      <div className="mb-[30px]">
        <Link href="/admin/buku" className="font-mono font-bold uppercase text-[0.85rem] bg-[#111] text-[#ccff00] px-[15px] py-[8px] border-[2px] border-[#111] shadow-[3px_3px_0px_#111] hover:-translate-y-1 inline-block no-underline">
          ← Kembali
        </Link>
      </div>

      <div className="bg-white border-[4px] border-[#111] shadow-[8px_8px_0px_#111] p-[30px] md:p-[40px]">
        <h2 className="font-serif italic font-black text-[2.5rem] mb-[30px] border-b-[3px] border-[#111] pb-[15px]">
          Tambah Buku Baru.
        </h2>

        <form action={simpanBuku} className="flex flex-col gap-[20px]">
          {/* IDENTITAS UTAMA */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-[20px]">
            <div className="flex flex-col gap-[8px]">
              <label className="font-mono font-bold uppercase tracking-wider text-[0.85rem]">Judul Buku *</label>
              <input type="text" name="judul" required className="p-[12px] border-[3px] border-[#111] bg-[#f4f4f0] font-sans text-[1.1rem] focus:outline-none focus:bg-[#ccff00]/20" />
            </div>
            <div className="flex flex-col gap-[8px]">
              <label className="font-mono font-bold uppercase tracking-wider text-[0.85rem]">Nama Penulis *</label>
              <input type="text" name="penulis" required className="p-[12px] border-[3px] border-[#111] bg-[#f4f4f0] font-sans text-[1.1rem] focus:outline-none focus:bg-[#ccff00]/20" />
            </div>
          </div>

          <div className="flex flex-col gap-[8px]">
            <label className="font-mono font-bold uppercase tracking-wider text-[0.85rem]">Slug URL Khusus (Opsional)</label>
            <input type="text" name="slug" placeholder="Kosongkan agar otomatis dari judul" className="p-[12px] border-[3px] border-[#111] bg-[#f4f4f0] font-sans text-[1rem] focus:outline-none focus:bg-[#ccff00]/20" />
          </div>

          <div className="flex flex-col gap-[8px]">
            <label className="font-mono font-bold uppercase tracking-wider text-[0.85rem]">Sinopsis Singkat</label>
            <textarea name="sinopsis" rows={5} className="p-[12px] border-[3px] border-[#111] bg-[#f4f4f0] font-sans text-[1rem] focus:outline-none focus:bg-[#ccff00]/20" />
          </div>

          {/* AREA UNGGAH GAMBAR SAMPUL */}
          <div className="flex flex-col gap-[8px]">
            <label className="font-mono font-bold uppercase tracking-wider text-[0.85rem]">Gambar Sampul (Upload dari Komputer) *</label>
            <input 
              type="file" 
              name="sampulFile" 
              accept="image/png, image/jpeg, image/webp"
              required 
              className="p-[10px] border-[3px] border-[#111] bg-[#f4f4f0] font-sans font-bold text-[0.9rem] file:mr-4 file:py-2 file:px-4 file:rounded-none file:border-[2px] file:border-[#111] file:text-[0.8rem] file:font-mono file:font-bold file:uppercase file:bg-[#ccff00] file:text-[#111] hover:file:bg-[#111] hover:file:text-[#ccff00] file:transition-colors file:cursor-pointer cursor-pointer" 
            />
            <span className="font-mono text-[0.7rem] text-[#666]">Format: JPG, PNG, WEBP (Maksimal 5MB)</span>
          </div>

          {/* SPESIFIKASI UMUM & STATUS */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-[20px] bg-[#e6e2d8] p-[20px] border-[3px] border-[#111]">
            <div className="flex flex-col gap-[8px]">
              <label className="font-mono font-bold uppercase text-[0.75rem]">ISBN</label>
              <input type="text" name="isbn" className="p-[10px] border-[2px] border-[#111] font-sans" />
            </div>
            <div className="flex flex-col gap-[8px]">
              <label className="font-mono font-bold uppercase text-[0.75rem]">Tahun Terbit</label>
              <input type="text" name="tahunTerbit" placeholder="Cth: 2026" className="p-[10px] border-[2px] border-[#111] font-sans" />
            </div>
            <div className="flex flex-col gap-[8px]">
              <label className="font-mono font-bold uppercase text-[0.75rem]">Status Buku</label>
              <select name="status" className="p-[10px] border-[2px] border-[#111] font-sans font-bold bg-white cursor-pointer focus:outline-none">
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
                <label className="font-mono font-bold uppercase text-[0.7rem] text-[#ff3333]">Harga Coret (Kosongkan jika tak ada diskon)</label>
                <input type="number" name="hargaAsliSoftCover" placeholder="Cth: 85000" className="p-[8px] border-[2px] border-[#111]" />
              </div>
              <div className="flex flex-col gap-[5px]">
                <label className="font-mono font-bold uppercase text-[0.7rem]">Harga Jual Akhir</label>
                <input type="number" name="hargaSoftCover" placeholder="Cth: 75000" className="p-[8px] border-[2px] border-[#111]" />
              </div>
            </div>
            {/* Hard Cover */}
            <div className="flex flex-col gap-[10px]">
              <h4 className="font-mono font-black uppercase text-[1rem] border-b-[2px] border-[#111] pb-[5px]">Hard Cover</h4>
              <div className="flex flex-col gap-[5px]">
                <label className="font-mono font-bold uppercase text-[0.7rem] text-[#ff3333]">Harga Coret (Kosongkan jika tak ada diskon)</label>
                <input type="number" name="hargaAsliHardCover" placeholder="Cth: 120000" className="p-[8px] border-[2px] border-[#111]" />
              </div>
              <div className="flex flex-col gap-[5px]">
                <label className="font-mono font-bold uppercase text-[0.7rem]">Harga Jual Akhir</label>
                <input type="number" name="hargaHardCover" placeholder="Cth: 99000" className="p-[8px] border-[2px] border-[#111]" />
              </div>
            </div>
          </div>

          {/* LINK MARKETPLACE */}
          <div className="flex flex-col gap-[15px] border-[3px] border-[#111] p-[20px]">
            <h3 className="font-serif font-black italic text-[1.5rem] border-b-[2px] border-[#111] pb-[10px]">Tautan Pembelian</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-[15px]">
              <input type="url" name="linkWhatsapp" placeholder="URL WhatsApp Admin" className="p-[10px] border-[2px] border-[#111] focus:bg-[#25D366]/20" />
              <input type="url" name="linkShopee" placeholder="URL Toko Shopee" className="p-[10px] border-[2px] border-[#111] focus:bg-[#EE4D2D]/20" />
              <input type="url" name="linkTokopedia" placeholder="URL Tokopedia" className="p-[10px] border-[2px] border-[#111] focus:bg-[#00AA5B]/20" />
              <input type="url" name="linkTiktok" placeholder="URL TikTok Shop" className="p-[10px] border-[2px] border-[#111] focus:bg-[#000]/20" />
            </div>
          </div>

          {/* TOMBOL ANTI DOUBLE-CLICK */}
          <SubmitButton />
          
        </form>
      </div>
    </div>
  );
}