import Link from "next/link";

export default function Home() {
  return (
    <>
      {/* HERO SECTION */}
      <section className="hero">
        <h1 className="hero-title">
          Mencetak<br />
          <span>Karya.</span><br />
          Menyergap<br />
          Makna.
        </h1>
        <p className="hero-desc">
          Sastra Serkap adalah ruang literasi independen. Kami menampung, mengkurasi, dan menerbitkan rintihan kata dari ujung jari ke layar, hingga kelak ke atas kertas.
        </p>
      </section>

      {/* TICKER MARQUEE */}
      <div className="marquee-container">
        <div className="marquee-text">
          ◆ EDISI 01: MERAYAP DI BAWAH KOTA ◆ TERBIT SETIAP TRIMINGGU ◆ BACA KARYA TERBARU ◆ EDISI 01: MERAYAP DI BAWAH KOTA ◆ TERBIT SETIAP TRIMINGGU ◆ BACA KARYA TERBARU ◆ 
        </div>
      </div>

      {/* KATALOG UTAMA (3 Kolom Grid) */}
      <div className="p-[20px] grid grid-cols-1 lg:grid-cols-3 gap-[20px] lg:gap-[2px] max-w-[1440px] mx-auto lg:bg-[#333] lg:p-[2px]">
        
        {/* KARYA 1: Puisi (Red) */}
        <Link href="#" className="card bg-red">
          <h2 className="card-title">Titus</h2>
          <p className="card-author">Doli Mayok</p>
          <p className="card-excerpt">Angin memukul jendela keras-keras, seolah membawa kabar dari masa lalu yang tak sempat kau selesaikan...</p>
          <svg className="abstract-art" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M50 90 L50 60 M50 60 L30 30 M50 60 L70 40 M30 30 L20 10 M30 30 L40 10 M70 40 L60 20 M70 40 L85 25" stroke="#111" strokeWidth="4" strokeLinecap="round" />
            <circle cx="50" cy="50" r="40" fill="#111" opacity="0.3" />
          </svg>
          <div className="card-footer"><span>Sastra Serkap</span><span>Syair</span></div>
        </Link>

        {/* KARYA 2: Cerpen (Teal) */}
        <Link href="#" className="card bg-teal">
          <h2 className="card-title" style={{ color: "#669999" }}>Abu-<br />abu</h2>
          <p className="card-author" style={{ color: "#669999" }}>Leo Tolstoy</p>
          <p className="card-excerpt" style={{ color: "#99cccc" }}>Seekor kelinci abu-abu tinggal di dekat sebuah desa selama musim dingin. Ketika malam tiba, ia akan menegakkan satu telinganya...</p>
          <div className="card-footer" style={{ color: "#669999" }}><span>Sastra Serkap</span><span>Tuturan Panjang</span></div>
        </Link>

        {/* KARYA 3: Cerpen (Purple) */}
        <Link href="#" className="card bg-purple">
          <h2 className="card-title">Kucing<br />Hitam</h2>
          <p className="card-author">Edgar Allan Poe</p>
          <p className="card-excerpt">Masa kecilku dikenal karena kelembutan hatiku. Namun, entah iblis apa yang merasukiku malam itu, memaksaku melakukan hal yang tak termaafkan pada hewan malang tersebut...</p>
          <div className="card-footer"><span>Sastra Serkap</span><span>Tuturan Panjang</span></div>
        </Link>

        {/* KOTAK REKOMENDASI REDAKSI */}
        <div className="rekomendasi-box span-2-row">
          <h2 className="rekomendasi-title">Pilihan<br />Kurator.</h2>
          <ul className="rek-list">
            <li>
              <Link href="#" className="rek-item">
                <span className="rek-kategori" style={{ color: "var(--c-lime)" }}># Syair</span>
                <span className="rek-judul">Nyanyian Akar Rumput</span>
              </Link>
            </li>
            <li>
              <Link href="#" className="rek-item">
                <span className="rek-kategori" style={{ color: "var(--c-cyan)" }}># Tuturan Panjang</span>
                <span className="rek-judul">Sebuah Kamar Tanpa Jendela</span>
              </Link>
            </li>
            <li>
              <Link href="#" className="rek-item">
                <span className="rek-kategori" style={{ color: "var(--c-red)" }}># Tutur Pandang</span>
                <span className="rek-judul">Menggugat Romantisasi Kemiskinan Kota</span>
              </Link>
            </li>
            <li>
              <Link href="#" className="rek-item">
                <span className="rek-kategori" style={{ color: "#aaa" }}># Dari Redaksi</span>
                <span className="rek-judul">Catatan Pinggir: Menyambut Edisi Pertama</span>
              </Link>
            </li>
            <li>
              <Link href="#" className="rek-item">
                <span className="rek-kategori" style={{ color: "var(--c-purple)" }}># Syair</span>
                <span className="rek-judul">Beri Daku Sumba</span>
              </Link>
            </li>
            <li>
              <Link href="#" className="rek-item">
                <span className="rek-kategori" style={{ color: "var(--c-lime)" }}># Tutur Pandang</span>
                <span className="rek-judul">Matinya Pengarang di Era Algoritma</span>
              </Link>
            </li>
          </ul>
        </div>

        {/* KARYA 4: Cerpen (Cyan) */}
        <Link href="#" className="card bg-cyan">
          <h2 className="card-title">Sebuah<br />Mimpi</h2>
          <p className="card-author">Franz Kafka</p>
          <p className="card-excerpt"><strong>Joseph K. bermimpi:</strong><br />Hari itu sangat indah dan K. ingin berjalan-jalan. Tetapi begitu ia melangkah dua langkah...</p>
          <svg className="abstract-art" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
            <polygon points="20,80 80,80 50,20" fill="none" stroke="#111" strokeWidth="3" />
            <circle cx="50" cy="50" r="15" fill="#111" />
          </svg>
          <div className="card-footer"><span>Sastra Serkap</span><span>Tuturan Panjang</span></div>
        </Link>

        {/* KARYA 5: Esai (Lime) */}
        <Link href="#" className="card bg-lime">
          <h2 className="card-title">Kota &<br />Ingatan</h2>
          <p className="card-author">Seneca</p>
          <p className="card-excerpt">Berapa banyak dari masa lalu yang benar-benar kita miliki, dan berapa banyak yang telah direkayasa oleh kesepian kita sendiri?</p>
          <div className="card-footer"><span>Sastra Serkap</span><span>Tutur Pandang</span></div>
        </Link>

        {/* KARYA 6: Cerpen (Purple - Spanning 2 Cols) */}
        <Link href="#" className="card bg-purple span-2-col">
          <h2 className="card-title">Tegak Lurus ke Langit</h2>
          <p className="card-author">Iwan Simatupang</p>
          <p className="card-excerpt">Tegak lurus dengan langit, ia berdiri di puncak bukit itu. Di kepalanya bulan sabit dari langit sebelum fajar. Di kakinya Tanah kemarau, tahun ini kelewat panjang...</p>
          <svg className="abstract-art" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" stroke="#fff" strokeWidth="2" style={{ right: "20px" }}>
            <line x1="20" y1="80" x2="20" y2="20" />
            <line x1="20" y1="80" x2="80" y2="80" />
            <path d="M20,20 L15,30 M20,20 L25,30" />
            <path d="M80,80 L70,75 M80,80 L70,85" />
            <path d="M20,50 Q50,50 50,80" fill="none" stroke="#fff" strokeDasharray="4" />
          </svg>
          <div className="card-footer"><span>Sastra Serkap</span><span>Tuturan Panjang</span></div>
        </Link>

        {/* KARYA 7: Puisi (Teal Gelap) */}
        <Link href="#" className="card bg-teal">
          <h2 className="card-title" style={{ color: "var(--c-lime)" }}>Luka<br />Kata</h2>
          <p className="card-author" style={{ color: "var(--c-lime)" }}>Sutardji C.B.</p>
          <p className="card-excerpt" style={{ color: "#aaa" }}>Menulis adalah cara berdarah tanpa harus terluka oleh pisau. Hanya tinta, tapi perihnya nyata.</p>
          <div className="card-footer" style={{ color: "var(--c-lime)" }}><span>Sastra Serkap</span><span>Syair</span></div>
        </Link>

        {/* KARYA 8: Opini (Red) */}
        <Link href="#" className="card bg-red">
          <h2 className="card-title">Bising</h2>
          <p className="card-author">Redaksi</p>
          <p className="card-excerpt">Kita terlalu sibuk berbicara sampai lupa caranya mendengar. Sastra Serkap hadir untuk menyergap diam.</p>
          <div className="card-footer"><span>Sastra Serkap</span><span>Dari Redaksi</span></div>
        </Link>

        {/* KARYA 9: Puisi (Cyan) */}
        <Link href="#" className="card bg-cyan">
          <h2 className="card-title">Malam<br />Ke-7</h2>
          <p className="card-author">Anonim</p>
          <p className="card-excerpt">Bintang jatuh tak pernah meminta permohonan. Kitalah yang rakus menitipkan asa pada benda mati yang terbakar.</p>
          <div className="card-footer"><span>Sastra Serkap</span><span>Syair</span></div>
        </Link>

      </div>
    </>
  );
}