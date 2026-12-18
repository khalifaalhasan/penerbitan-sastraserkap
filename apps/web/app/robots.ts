import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*", // Berlaku untuk semua robot (Google, Bing, dll)
      allow: "/", // Boleh membaca semua halaman publik
      disallow: ["/dashboard", "/login", "/api/"], // DILARANG KERAS masuk ke dashboard dan API
    },
    // Memberi tahu robot di mana letak peta situs kita
    sitemap: "https://sastraserkap.id/sitemap.xml",
  };
}
