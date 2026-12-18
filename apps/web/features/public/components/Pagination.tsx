import Link from "next/link";

export default function Pagination({ 
  currentPage, 
  totalPages 
}: { 
  currentPage: number, 
  totalPages: number 
}) {
  // Sembunyikan paginasi jika data hanya 1 halaman
  if (totalPages <= 1) return null;

  return (
    <div className="flex justify-center items-center gap-[10px] my-[60px] font-typewriter w-full">
      {/* TOMBOL PREV */}
      {currentPage > 1 ? (
        <Link 
          href={`/?page=${currentPage - 1}`} 
          className="bg-bg-paper border-2 border-c-ink text-c-ink p-[10px_20px] font-bold shadow-[4px_4px_0px_var(--c-lime)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_var(--c-lime)] transition-all uppercase"
        >
          ◄ Lebih Baru
        </Link>
      ) : (
        <span className="bg-bg-paper border-2 border-c-ink text-[#aaa] p-[10px_20px] font-bold opacity-50 cursor-not-allowed uppercase">
          ◄ Lebih Baru
        </span>
      )}

      {/* INDIKATOR HALAMAN */}
      <span className="font-bold text-c-ink px-[15px] text-[1.1rem]">
        {currentPage} / {totalPages}
      </span>

      {/* TOMBOL NEXT */}
      {currentPage < totalPages ? (
        <Link 
          href={`/?page=${currentPage + 1}`} 
          className="bg-c-ink border-2 border-c-ink text-c-lime p-[10px_20px] font-bold shadow-[4px_4px_0px_var(--c-lime)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_var(--c-lime)] transition-all uppercase"
        >
          Lebih Lama ►
        </Link>
      ) : (
        <span className="bg-c-ink border-2 border-c-ink text-[#555] p-[10px_20px] font-bold opacity-50 cursor-not-allowed uppercase">
          Lebih Lama ►
        </span>
      )}
    </div>
  );
}