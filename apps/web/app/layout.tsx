import "@repo/ui/styles.css";

import type { Metadata } from "next";
import { Playfair_Display, Space_Grotesk } from "next/font/google";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Penerbitan Sastra Serkap — Platform Kurasi & Naskah",
  description:
    "Platform digital terpadu penerbitan karya sastra dan puisi Sastra Serkap.",
};

import { Providers } from "./providers";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className="dark">
      <body
        className={`${spaceGrotesk.variable} ${playfair.variable} font-sans bg-[#0a0a0a] text-[#f4f4f0] antialiased selection:bg-[#ccff00] selection:text-[#0a0a0a] min-h-screen`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
