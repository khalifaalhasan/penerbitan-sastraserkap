import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-[#111] text-[#f0ede6] p-[60px_20px_30px_20px] border-t-[8px] border-[#f0ede6] flex flex-col items-center text-center mt-[60px]">
      <div className="font-serif text-[clamp(3rem,8vw,5rem)] italic font-black leading-none mb-[25px] tracking-tight">
        sastra serkap
      </div>

      {/* ELEMEN BARCODE KUSTOM (Putih #fff) */}
      <div
        className="w-[180px] h-[60px] mb-[30px] opacity-90"
        style={{
          background:
            "repeating-linear-gradient(90deg, #fff, #fff 4px, transparent 4px, transparent 8px, #fff 8px, #fff 10px, transparent 10px, transparent 16px, #fff 16px, #fff 20px, transparent 20px, transparent 22px)",
        }}
      ></div>

      {/* MENU FOOTER (Penutur sudah dihapus) */}
      <div className="flex gap-[25px] flex-wrap justify-center mb-[40px] font-mono text-[0.95rem] font-bold uppercase tracking-wider">
        <Link
          href="/kirim-tulisan"
          className="text-[#f0ede6] no-underline border-b-2 border-transparent hover:border-[#ff3333] hover:text-[#ff3333] transition-colors"
        >
          Kirim Tulisan
        </Link>
        <a
          href="https://instagram.com/sastraserkap.id"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#f0ede6] no-underline border-b-2 border-transparent hover:border-[#ccff00] hover:text-[#ccff00] transition-colors"
        >
          Instagram
        </a>
        <Link
          href="/tentang-redaksi"
          className="text-[#f0ede6] no-underline border-b-2 border-transparent hover:border-[#cc99ff] hover:text-[#cc99ff] transition-colors"
        >
          Tentang Redaksi
        </Link>
                <Link
          href="/profil-penerbit"
          className="text-[#f0ede6] no-underline border-b-2 border-transparent hover:border-[#cc99ff] hover:text-[#cc99ff] transition-colors"
        >
          Profil Penerbit
        </Link>
      </div>
      

      <p className="font-sans text-[0.8rem] text-[#888] font-medium">
        &copy; {new Date().getFullYear()} Sastra Serkap. Seluruh hak cipta dan
        kekeliruan dilindungi.
      </p>
    </footer>
  );
}
