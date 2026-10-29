import type { Metadata } from "next";
import {
  Space_Grotesk,
  Playfair_Display,
  Special_Elite,
} from "next/font/google";
import "./globals.css";

// Definisi Font Global
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
});
const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
});
const specialElite = Special_Elite({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-special-elite",
});

// Metadata Dasar Website
export const metadata: Metadata = {
  title: "Penerbit & Media Sastra Serkap",
  description: "Sastra Serkap, menggali berbagai kemungkinan teks dan wacana.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="id"
      className={`${spaceGrotesk.variable} ${playfair.variable} ${specialElite.variable}`}
    >
      <body className="font-sans bg-bg-dark text-[#f4f4f0] antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
