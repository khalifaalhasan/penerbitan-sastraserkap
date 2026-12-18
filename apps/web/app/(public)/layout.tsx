import { Special_Elite } from "next/font/google";

import Footer from "@/features/public/components/Footer";
import Navbar from "@/features/public/components/Navbar";

import "./public.css";

const specialElite = Special_Elite({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-mono",
});

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={`${specialElite.variable} situs-publik flex min-h-[100dvh] flex-col`}
    >
      <Navbar />
      <main className="w-full flex-grow pt-[80px] md:pt-[100px]">
        {children}
      </main>
      <Footer />
    </div>
  );
}
