import Navbar from "@/components/public/Navbar";
import Footer from "@/components/public/Footer";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col min-h-[100dvh]">
      {/* 1. Navbar selalu di atas */}
      <Navbar />

      {/* 2. Konten Halaman - DIKEMBALIKAN FULL WIDTH SEPERTI SEMULA */}
      <main className="flex-grow w-full pt-[80px] md:pt-[100px]">
        {children}
      </main>

      {/* 3. Footer selalu di bawah */}
      <Footer />
    </div>
  );
}
