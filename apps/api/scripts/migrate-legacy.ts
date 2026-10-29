import "dotenv/config"

import { Pool } from "pg"

const sourceUrl = process.env.LEGACY_DATABASE_URL
const targetUrl = process.env.DATABASE_URL

if (!sourceUrl) {
  throw new Error("LEGACY_DATABASE_URL is required")
}

if (!targetUrl) {
  throw new Error("DATABASE_URL is required")
}

const source = new Pool({ connectionString: sourceUrl })
const target = new Pool({ connectionString: targetUrl })

type Row = Record<string, unknown>

async function copyTable(
  table: string,
  columns: string[],
  options: { conflict?: string } = {}
) {
  const result = await source.query<Row>(`SELECT * FROM "${table}"`)
  let copied = 0

  for (const row of result.rows) {
    const values = columns.map((column) => row[column] ?? null)
    const placeholders = columns.map((_, index) => `$${index + 1}`).join(", ")
    const quoted = columns.map((column) => `"${column}"`).join(", ")
    const conflict = options.conflict ?? '("id") DO NOTHING'

    const inserted = await target.query(
      `INSERT INTO "${table}" (${quoted}) VALUES (${placeholders}) ON CONFLICT ${conflict}`,
      values
    )
    copied += inserted.rowCount ?? 0
  }

  console.log(`${table}: ${copied}/${result.rowCount ?? 0} rows copied`)
}

async function copyLegacyContent() {
  await copyTable("Penutur", [
    "id",
    "nama",
    "slug",
    "bioSingkat",
    "fotoUrl",
    "createdAt"
  ])

  await copyTable("Edisi", [
    "id",
    "nomorEdisi",
    "temaJudul",
    "slug",
    "status",
    "tanggalTerbit",
    "createdAt"
  ])

  await copyTable("Ilustrasi", [
    "id",
    "url",
    "altText",
    "ilustratorId",
    "createdAt"
  ])

  await copyTable("Karya", [
    "id",
    "judul",
    "slug",
    "isiKarya",
    "ilustrasiUrl",
    "rubrik",
    "status",
    "tanggalTerbit",
    "penuturId",
    "edisiId",
    "createdAt",
    "updatedAt"
  ])

  await copyTable("Buku", [
    "id",
    "judul",
    "slug",
    "penulis",
    "isbn",
    "tahunTerbit",
    "hargaAsliSoftCover",
    "hargaSoftCover",
    "hargaAsliHardCover",
    "hargaHardCover",
    "status",
    "sinopsis",
    "sampulUrl",
    "linkWhatsapp",
    "linkShopee",
    "linkTokopedia",
    "linkTiktok",
    "createdAt",
    "updatedAt"
  ])

  const relation = await source.query<Row>(
    'SELECT "A", "B" FROM "_IlustrasiToKarya"'
  )
  let linked = 0

  for (const row of relation.rows) {
    const inserted = await target.query(
      'INSERT INTO "_IlustrasiToKarya" ("A", "B") VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [row.A, row.B]
    )
    linked += inserted.rowCount ?? 0
  }

  console.log(
    `_IlustrasiToKarya: ${linked}/${relation.rowCount ?? 0} rows copied`
  )
}

copyLegacyContent()
  .then(() => {
    console.log("Legacy content migration completed")
  })
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => {
    await source.end()
    await target.end()
  })
