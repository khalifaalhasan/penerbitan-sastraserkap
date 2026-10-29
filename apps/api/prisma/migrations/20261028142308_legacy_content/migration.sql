-- CreateEnum
CREATE TYPE "Status" AS ENUM ('DRAFT', 'PUBLISHED');

-- CreateEnum
CREATE TYPE "Rubrik" AS ENUM ('SYAIR', 'TUTURAN_PANJANG', 'TUTUR_PANDANG', 'DARI_REDAKSI');

-- CreateTable
CREATE TABLE "Penutur" (
    "id" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "slug" TEXT,
    "bioSingkat" TEXT,
    "fotoUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Penutur_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Edisi" (
    "id" TEXT NOT NULL,
    "nomorEdisi" TEXT NOT NULL,
    "temaJudul" TEXT NOT NULL,
    "slug" TEXT,
    "status" "Status" NOT NULL DEFAULT 'DRAFT',
    "tanggalTerbit" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Edisi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Karya" (
    "id" TEXT NOT NULL,
    "judul" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "isiKarya" TEXT NOT NULL,
    "ilustrasiUrl" TEXT,
    "rubrik" "Rubrik" NOT NULL,
    "status" "Status" NOT NULL DEFAULT 'DRAFT',
    "tanggalTerbit" TIMESTAMP(3),
    "penuturId" TEXT,
    "edisiId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Karya_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Ilustrasi" (
    "id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "altText" TEXT,
    "ilustratorId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Ilustrasi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Buku" (
    "id" TEXT NOT NULL,
    "judul" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "penulis" TEXT NOT NULL,
    "isbn" TEXT,
    "tahunTerbit" TEXT,
    "hargaAsliSoftCover" INTEGER,
    "hargaSoftCover" INTEGER,
    "hargaAsliHardCover" INTEGER,
    "hargaHardCover" INTEGER,
    "status" TEXT NOT NULL DEFAULT 'Telah Terbit',
    "sinopsis" TEXT,
    "sampulUrl" TEXT,
    "linkWhatsapp" TEXT,
    "linkShopee" TEXT,
    "linkTokopedia" TEXT,
    "linkTiktok" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Buku_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_IlustrasiToKarya" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_IlustrasiToKarya_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "Penutur_slug_key" ON "Penutur"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Edisi_nomorEdisi_key" ON "Edisi"("nomorEdisi");

-- CreateIndex
CREATE UNIQUE INDEX "Edisi_slug_key" ON "Edisi"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Karya_slug_key" ON "Karya"("slug");

-- CreateIndex
CREATE INDEX "Karya_status_rubrik_idx" ON "Karya"("status", "rubrik");

-- CreateIndex
CREATE INDEX "Karya_edisiId_idx" ON "Karya"("edisiId");

-- CreateIndex
CREATE UNIQUE INDEX "Buku_slug_key" ON "Buku"("slug");

-- CreateIndex
CREATE INDEX "_IlustrasiToKarya_B_index" ON "_IlustrasiToKarya"("B");

-- AddForeignKey
ALTER TABLE "Karya" ADD CONSTRAINT "Karya_penuturId_fkey" FOREIGN KEY ("penuturId") REFERENCES "Penutur"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Karya" ADD CONSTRAINT "Karya_edisiId_fkey" FOREIGN KEY ("edisiId") REFERENCES "Edisi"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Ilustrasi" ADD CONSTRAINT "Ilustrasi_ilustratorId_fkey" FOREIGN KEY ("ilustratorId") REFERENCES "Penutur"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_IlustrasiToKarya" ADD CONSTRAINT "_IlustrasiToKarya_A_fkey" FOREIGN KEY ("A") REFERENCES "Ilustrasi"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_IlustrasiToKarya" ADD CONSTRAINT "_IlustrasiToKarya_B_fkey" FOREIGN KEY ("B") REFERENCES "Karya"("id") ON DELETE CASCADE ON UPDATE CASCADE;
