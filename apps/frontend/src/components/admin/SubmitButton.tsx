"use client";

import { useFormStatus } from "react-dom";

export default function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className={`mt-[20px] border-[4px] border-[#111] font-mono font-black uppercase text-[1.2rem] py-[15px] transition-all 
        ${
          pending
            ? "bg-[#e6e2d8] text-[#888] cursor-not-allowed shadow-none translate-y-[2px]"
            : "bg-[#ccff00] text-[#111] shadow-[6px_6px_0px_#111] hover:-translate-y-1 hover:shadow-[8px_8px_0px_#111] cursor-pointer"
        }
      `}
    >
      {pending ? "[ MENYIMPAN DATA... ]" : "Simpan & Terbitkan Buku"}
    </button>
  );
}