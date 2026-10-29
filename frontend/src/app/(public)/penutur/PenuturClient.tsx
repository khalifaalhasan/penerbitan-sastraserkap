"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

interface PenuturNode {
  id: string;
  nama: string;
  slug: string | null;
}

export default function PenuturClient({
  initialAuthors,
}: {
  initialAuthors: PenuturNode[];
}) {
  const [currentFilter, setCurrentFilter] = useState("Semua");
  // Default ukuran layar 1024 (Desktop) agar Server & SEO bisa langsung merender tanpa error
  const [windowWidth, setWindowWidth] = useState(1024);
  const [isMounted, setIsMounted] = useState(false);

  const alphabets = [
    "Semua",
    ...Array.from(Array(26)).map((_, i) => String.fromCharCode(i + 65)),
  ];

  useEffect(() => {
    // Saat klien (browser) sudah siap, ambil ukuran layar aslinya
    setIsMounted(true);
    setWindowWidth(window.innerWidth);

    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const filteredAuthors =
    currentFilter === "Semua"
      ? initialAuthors
      : initialAuthors.filter((item) =>
          item.nama.toUpperCase().startsWith(currentFilter),
        );

  const generateNetPositions = () => {
    const numNodes = filteredAuthors.length;
    if (numNodes === 0) return { positions: [], minHeight: 400, cols: 1 };

    let cols = Math.max(2, Math.ceil(Math.sqrt(numNodes)));

    // Mobile First: Penyesuaian jumlah kolom otomatis
    if (windowWidth > 0 && windowWidth < 600) {
      cols = Math.min(cols, 2);
    } else if (windowWidth > 0 && windowWidth < 900) {
      cols = Math.min(cols, 3);
    }

    const rows = Math.ceil(numNodes / cols);
    const rowHeight = 100;
    const minHeight = isMounted
      ? Math.max(window.innerHeight * 0.7, rows * rowHeight)
      : 600;

    const positions = [];
    for (let i = 0; i < numNodes; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const cellWidth = 100 / cols;
      const cellHeight = 100 / rows;

      const seed =
        filteredAuthors[i].nama.charCodeAt(0) +
        filteredAuthors[i].nama.charCodeAt(filteredAuthors[i].nama.length - 1);
      const randomOffsetX = (seed % 40) / 100 + 0.3;
      const randomOffsetY = ((seed * 2) % 40) / 100 + 0.3;

      const x = col * cellWidth + randomOffsetX * cellWidth;
      const y = row * cellHeight + randomOffsetY * cellHeight;

      positions.push({
        id: filteredAuthors[i].id,
        name: filteredAuthors[i].nama,
        slug: filteredAuthors[i].slug,
        x,
        y,
      });
    }

    return { positions, minHeight, cols };
  };

  const { positions, minHeight, cols } = generateNetPositions();

  return (
    <div className="w-full flex flex-col font-sans bg-[#0a0a0a] min-h-[100dvh]">
      <header className="pt-[120px] pb-[40px] px-[20px] text-center z-10">
        <h1 className="font-serif text-[clamp(2.5rem,6vw,4.5rem)] font-black italic text-[#f4f4f0] leading-none mb-[10px] lowercase tracking-tight">
          daftar penutur.
        </h1>
      </header>

      <div className="flex flex-wrap justify-center gap-[8px] px-[20px] pb-[30px] z-10 max-w-[800px] mx-auto">
        {alphabets.map((letter) => (
          <button
            key={letter}
            onClick={() => setCurrentFilter(letter)}
            className={`px-[10px] py-[5px] font-mono font-bold text-[0.9rem] border transition-all duration-200 ${
              currentFilter === letter
                ? "bg-[#f4f4f0] text-[#111111] border-[#f4f4f0] shadow-[2px_2px_0px_#ccff00]"
                : "bg-transparent text-[#666666] border-[#333333] hover:text-[#f4f4f0] hover:border-[#f4f4f0]"
            }`}
          >
            {letter}
          </button>
        ))}
      </div>

      <main
        className="relative grow w-full border-t-[2px] border-b-[2px] border-[#333333] overflow-hidden"
        style={{
          minHeight: `${minHeight}px`,
          backgroundImage:
            "radial-gradient(circle, #1a1a1a 1px, transparent 1px)",
          backgroundSize: "30px 30px",
        }}
      >
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
          {positions.map((current, i) => {
            const lines = [];
            if (i + 1 < positions.length && (i + 1) % cols !== 0) {
              const next = positions[i + 1];
              lines.push(
                <line
                  key={`h-${i}`}
                  x1={`${current.x}%`}
                  y1={`${current.y}%`}
                  x2={`${next.x}%`}
                  y2={`${next.y}%`}
                  stroke="#333"
                  strokeWidth="1.5"
                  strokeDasharray="5,5"
                />,
              );
            }
            if (i + cols < positions.length) {
              const bottom = positions[i + cols];
              lines.push(
                <line
                  key={`v-${i}`}
                  x1={`${current.x}%`}
                  y1={`${current.y}%`}
                  x2={`${bottom.x}%`}
                  y2={`${bottom.y}%`}
                  stroke="#333"
                  strokeWidth="1.5"
                  strokeDasharray="5,5"
                />,
              );
            }
            if (
              i % 3 === 0 &&
              i + cols + 1 < positions.length &&
              (i + 1) % cols !== 0
            ) {
              const diagonal = positions[i + cols + 1];
              lines.push(
                <line
                  key={`d-${i}`}
                  x1={`${current.x}%`}
                  y1={`${current.y}%`}
                  x2={`${diagonal.x}%`}
                  y2={`${diagonal.y}%`}
                  stroke="#444"
                  strokeWidth="1"
                />,
              );
            }
            return lines;
          })}
        </svg>

        {filteredAuthors.length === 0 ? (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-mono text-[#555] font-bold tracking-wider uppercase text-center w-full">
            [ Belum ada penutur di jaring ini ]
          </div>
        ) : (
          positions.map((pos, index) => (
            <Link
              key={index}
              href={`/penutur/${pos.slug}`}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-10 px-[10px] md:px-[14px] py-[4px] md:py-[6px] bg-[#111] text-[#f4f4f0] font-mono font-bold text-[0.85rem] md:text-[1rem] whitespace-nowrap border-[2px] border-[#333] hover:border-[#ccff00] hover:text-[#ccff00] hover:shadow-[4px_4px_0px_#ccff00] hover:-translate-y-1 transition-all group"
              style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
            >
              {pos.name}
            </Link>
          ))
        )}
      </main>
    </div>
  );
}
