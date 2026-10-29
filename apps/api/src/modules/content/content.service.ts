import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException
} from "@nestjs/common"
import slugify from "slugify"

import { paginationArgs, paginationMeta } from "../../common/dto/pagination-query.dto"
import type { Prisma } from "../../generated/prisma/client"
import { prisma } from "../../prisma/client"
import {
  AdminListBukuQueryDto,
  AdminListKaryaQueryDto,
  AdminListPenuturQueryDto,
  ListBukuQueryDto,
  ListEdisiQueryDto,
  ListGaleriQueryDto,
  ListKaryaQueryDto,
  SearchQueryDto
} from "./dto/content-query.dto"
import { CreateBukuDto, UpdateBukuDto } from "./dto/buku.dto"
import { CreateEdisiDto, UpdateEdisiDto } from "./dto/edisi.dto"
import { CreateIlustrasiDto, UpdateIlustrasiDto } from "./dto/ilustrasi.dto"
import { CreateKaryaDto, UpdateKaryaDto } from "./dto/karya.dto"
import { CreatePenuturDto, UpdatePenuturDto } from "./dto/penutur.dto"

const penuturSelect = {
  id: true,
  nama: true,
  slug: true,
  bioSingkat: true,
  fotoUrl: true
} satisfies Prisma.PenuturSelect

const edisiSummarySelect = {
  id: true,
  nomorEdisi: true,
  temaJudul: true,
  slug: true,
  status: true,
  tanggalTerbit: true
} satisfies Prisma.EdisiSelect

const ilustrasiInclude = {
  ilustrator: {
    select: penuturSelect
  }
} satisfies Prisma.IlustrasiInclude

export const karyaInclude = {
  penutur: {
    select: penuturSelect
  },
  edisi: {
    select: edisiSummarySelect
  },
  ilustrasi: {
    include: ilustrasiInclude
  }
} satisfies Prisma.KaryaInclude

export const edisiInclude = {
  karya: {
    where: {
      status: "PUBLISHED"
    },
    orderBy: {
      tanggalTerbit: "desc" as const
    },
    include: {
      penutur: {
        select: penuturSelect
      }
    }
  },
  _count: {
    select: {
      karya: true
    }
  }
} satisfies Prisma.EdisiInclude

export const penuturInclude = {
  _count: {
    select: {
      karya: true
    }
  }
} satisfies Prisma.PenuturInclude

export const penuturDetailInclude = {
  karya: {
    where: {
      status: "PUBLISHED",
      OR: [{ edisiId: null }, { edisi: { status: "PUBLISHED" } }]
    },
    orderBy: {
      tanggalTerbit: "desc" as const
    },
    include: {
      penutur: {
        select: penuturSelect
      },
      edisi: {
        select: edisiSummarySelect
      },
      ilustrasi: {
        include: ilustrasiInclude
      }
    }
  },
  ilustrasi: {
    orderBy: {
      createdAt: "desc" as const
    },
    include: ilustrasiInclude
  },
  _count: {
    select: {
      karya: true
    }
  }
} satisfies Prisma.PenuturInclude

export const galeriInclude = {
  ilustrator: {
    select: penuturSelect
  },
  _count: {
    select: {
      karya: true
    }
  }
} satisfies Prisma.IlustrasiInclude

export type KaryaRecord = Prisma.KaryaGetPayload<{
  include: typeof karyaInclude
}>

export type EdisiRecord = Prisma.EdisiGetPayload<{
  include: typeof edisiInclude
}>

export type PenuturRecord = Prisma.PenuturGetPayload<{
  include: typeof penuturInclude
}>

export type PenuturDetailRecord = Prisma.PenuturGetPayload<{
  include: typeof penuturDetailInclude
}>

export type GaleriRecord = Prisma.IlustrasiGetPayload<{
  include: typeof galeriInclude
}>

function toKarya(karya: KaryaRecord) {
  return {
    ...karya,
    ilustrasiUrl: karya.ilustrasiUrl ?? karya.ilustrasi[0]?.url ?? null
  }
}

function toEdisi(edisi: EdisiRecord) {
  return edisi
}

function toPenutur(penutur: PenuturRecord) {
  return penutur
}

function toPenuturDetail(penutur: PenuturDetailRecord) {
  return penutur
}

function toGaleri(ilustrasi: GaleriRecord) {
  return ilustrasi
}

@Injectable()
export class ContentService {
  async listKarya(query: ListKaryaQueryDto) {
    const { page, limit, skip, take } = paginationArgs(query)
    const where = this.publicKaryaWhere({
      ...(query.rubrik ? { rubrik: query.rubrik } : {}),
      ...(query.q
        ? {
            OR: [
              { judul: { contains: query.q, mode: "insensitive" } },
              { isiKarya: { contains: query.q, mode: "insensitive" } }
            ]
          }
        : {})
    })

    const [records, total] = await prisma.$transaction([
      prisma.karya.findMany({
        where,
        include: karyaInclude,
        orderBy: { tanggalTerbit: "desc" },
        skip,
        take
      }),
      prisma.karya.count({ where })
    ])

    return {
      success: true,
      data: records.map(toKarya),
      ...paginationMeta(total, page, limit)
    }
  }

  async findKaryaBySlug(slug: string) {
    const karya = await prisma.karya.findFirst({
      where: this.publicKaryaWhere({ slug }),
      include: karyaInclude
    })

    if (!karya) {
      throw new NotFoundException("Karya not found")
    }

    return { success: true, data: toKarya(karya) }
  }

  async listEdisi(query: ListEdisiQueryDto) {
    const { page, limit, skip, take } = paginationArgs(query)
    const where: Prisma.EdisiWhereInput = {
      status: "PUBLISHED"
    }

    const [records, total] = await prisma.$transaction([
      prisma.edisi.findMany({
        where,
        include: edisiInclude,
        orderBy: { tanggalTerbit: "desc" },
        skip,
        take
      }),
      prisma.edisi.count({ where })
    ])

    return {
      success: true,
      data: records.map(toEdisi),
      ...paginationMeta(total, page, limit)
    }
  }

  async findEdisiBySlug(slug: string, page = 1) {
    const edisi = await prisma.edisi.findFirst({
      where: { slug, status: "PUBLISHED" }
    })

    if (!edisi) {
      throw new NotFoundException("Edisi not found")
    }

    const limit = 12
    const where = this.publicKaryaWhere({ edisiId: edisi.id })
    const [records, total] = await prisma.$transaction([
      prisma.karya.findMany({
        where,
        include: karyaInclude,
        orderBy: { tanggalTerbit: "desc" },
        skip: (page - 1) * limit,
        take: limit
      }),
      prisma.karya.count({ where })
    ])

    return {
      success: true,
      edisiInfo: edisi,
      data: records.map(toKarya),
      ...paginationMeta(total, page, limit)
    }
  }

  async listPenutur() {
    const records = await prisma.penutur.findMany({
      include: penuturInclude,
      orderBy: { nama: "asc" }
    })

    return { success: true, data: records.map(toPenutur) }
  }

  async findPenuturBySlug(slug: string) {
    const penutur = await prisma.penutur.findFirst({
      where: { slug },
      include: penuturDetailInclude
    })

    if (!penutur) {
      throw new NotFoundException("Penutur not found")
    }

    return { success: true, data: toPenuturDetail(penutur) }
  }

  async listBuku(query: ListBukuQueryDto) {
    const { page, limit, skip, take } = paginationArgs(query)
    const where: Prisma.BukuWhereInput = query.q
      ? {
          OR: [
            { judul: { contains: query.q, mode: "insensitive" } },
            { penulis: { contains: query.q, mode: "insensitive" } },
            { isbn: { contains: query.q, mode: "insensitive" } }
          ]
        }
      : {}

    const [records, total] = await prisma.$transaction([
      prisma.buku.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take
      }),
      prisma.buku.count({ where })
    ])

    return {
      success: true,
      data: records,
      ...paginationMeta(total, page, limit)
    }
  }

  async findBukuBySlug(slug: string) {
    const buku = await prisma.buku.findFirst({
      where: { slug }
    })

    if (!buku) {
      throw new NotFoundException("Buku not found")
    }

    return { success: true, data: buku }
  }

  async search(query: SearchQueryDto) {
    const keyword = query.q.trim()

    if (!keyword) {
      return { success: true, data: [] }
    }

    const [penutur, karya] = await prisma.$transaction([
      prisma.penutur.findMany({
        where: {
          nama: { contains: keyword, mode: "insensitive" }
        },
        select: {
          id: true,
          nama: true,
          slug: true,
          bioSingkat: true
        },
        orderBy: { nama: "asc" },
        take: 3
      }),
      prisma.karya.findMany({
        where: this.publicKaryaWhere({
          OR: [
            { judul: { contains: keyword, mode: "insensitive" } },
            { isiKarya: { contains: keyword, mode: "insensitive" } }
          ]
        }),
        select: {
          id: true,
          judul: true,
          slug: true,
          rubrik: true,
          penutur: { select: { nama: true } },
          edisi: { select: { nomorEdisi: true } }
        },
        orderBy: { tanggalTerbit: "desc" },
        take: 7
      })
    ])

    return {
      success: true,
      data: [
        ...penutur.map((item) => ({ ...item, tipe: "PENUTUR" })),
        ...karya.map((item) => ({ ...item, tipe: "KARYA" }))
      ]
    }
  }

  async galeri(query: ListGaleriQueryDto) {
    const records = await prisma.ilustrasi.findMany({
      include: galeriInclude,
      orderBy: { createdAt: "desc" },
      take: query.limit ?? 30
    })

    return { success: true, data: records.map(toGaleri) }
  }

  async adminDashboard() {
    const [karyaPublished, karyaDraft, penutur, edisiPublished, karya] =
      await prisma.$transaction([
        prisma.karya.count({ where: { status: "PUBLISHED" } }),
        prisma.karya.count({ where: { status: "DRAFT" } }),
        prisma.penutur.count(),
        prisma.edisi.count({ where: { status: "PUBLISHED" } }),
        prisma.karya.findMany({
          include: karyaInclude,
          orderBy: { updatedAt: "desc" },
          take: 20
        })
      ])

    return {
      success: true,
      stats: {
        karyaPublished,
        karyaDraft,
        penutur,
        edisiPublished
      },
      data: karya.map(toKarya)
    }
  }

  async adminListKarya(query: AdminListKaryaQueryDto) {
    const { page, limit, skip, take } = paginationArgs(query)
    const where: Prisma.KaryaWhereInput = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.rubrik ? { rubrik: query.rubrik } : {}),
      ...(query.q
        ? {
            OR: [
              { judul: { contains: query.q, mode: "insensitive" } },
              { isiKarya: { contains: query.q, mode: "insensitive" } }
            ]
          }
        : {})
    }

    const [records, total] = await prisma.$transaction([
      prisma.karya.findMany({
        where,
        include: karyaInclude,
        orderBy: { updatedAt: "desc" },
        skip,
        take
      }),
      prisma.karya.count({ where })
    ])

    return {
      success: true,
      data: records.map(toKarya),
      ...paginationMeta(total, page, limit)
    }
  }

  async adminFindKarya(id: string) {
    const karya = await prisma.karya.findUnique({
      where: { id },
      include: karyaInclude
    })

    if (!karya) {
      throw new NotFoundException("Karya not found")
    }

    return { success: true, data: toKarya(karya) }
  }

  async adminCreateKarya(dto: CreateKaryaDto) {
    const status = dto.status ?? "DRAFT"
    const penuturId = await this.resolvePenuturId(
      dto.penuturId,
      dto.penulis,
      dto.rubrik
    )
    const slug = await this.uniqueKaryaSlug(dto.slug ?? dto.judul)

    if (dto.ilustrasiId) {
      await this.assertIlustrasi(dto.ilustrasiId)
    }

    try {
      const karya = await prisma.karya.create({
        data: {
          judul: dto.judul,
          slug,
          isiKarya: dto.isiKarya,
          rubrik: dto.rubrik,
          status,
          tanggalTerbit: this.resolveTanggalTerbit(
            dto.tanggalTerbit,
            status,
            null
          ),
          penuturId,
          edisiId: dto.edisiId ?? null,
          ilustrasiUrl: dto.ilustrasiUrl ?? null,
          ...(dto.ilustrasiId
            ? { ilustrasi: { connect: { id: dto.ilustrasiId } } }
            : {})
        },
        include: karyaInclude
      })

      return { success: true, data: toKarya(karya) }
    } catch (error) {
      this.rethrow(error, "Karya")
    }
  }

  async adminUpdateKarya(id: string, dto: UpdateKaryaDto) {
    const existing = await prisma.karya.findUnique({
      where: { id },
      include: karyaInclude
    })

    if (!existing) {
      throw new NotFoundException("Karya not found")
    }

    const status = dto.status ?? existing.status
    const penuturId =
      dto.penuturId !== undefined ||
      dto.penulis !== undefined ||
      dto.rubrik !== undefined
        ? await this.resolvePenuturId(dto.penuturId, dto.penulis, dto.rubrik)
        : undefined

    if (dto.ilustrasiId) {
      await this.assertIlustrasi(dto.ilustrasiId)
    }

    const slug = dto.slug
      ? await this.uniqueKaryaSlug(dto.slug, id)
      : existing.slug

    try {
      const karya = await prisma.karya.update({
        where: { id },
        data: {
          ...(dto.judul !== undefined ? { judul: dto.judul } : {}),
          slug,
          ...(dto.isiKarya !== undefined ? { isiKarya: dto.isiKarya } : {}),
          ...(dto.rubrik !== undefined ? { rubrik: dto.rubrik } : {}),
          status,
          tanggalTerbit: this.resolveTanggalTerbit(
            dto.tanggalTerbit,
            status,
            existing.tanggalTerbit
          ),
          ...(penuturId !== undefined
            ? {
                penutur: penuturId
                  ? { connect: { id: penuturId } }
                  : { disconnect: true }
              }
            : {}),
          ...(dto.edisiId !== undefined
            ? {
                edisi: dto.edisiId
                  ? { connect: { id: dto.edisiId } }
                  : { disconnect: true }
              }
            : {}),
          ...(dto.ilustrasiUrl !== undefined || dto.hapusGambarLama
            ? {
                ilustrasiUrl: dto.hapusGambarLama
                  ? null
                  : (dto.ilustrasiUrl ?? null)
              }
            : {}),
          ...(dto.ilustrasiId
            ? {
                ilustrasi: { set: [{ id: dto.ilustrasiId }] }
              }
            : dto.hapusGambarLama
              ? {
                  ilustrasi: { set: [] }
                }
              : {})
        },
        include: karyaInclude
      })

      return { success: true, data: toKarya(karya) }
    } catch (error) {
      this.rethrow(error, "Karya")
    }
  }

  async adminDeleteKarya(id: string) {
    try {
      await prisma.karya.delete({ where: { id } })
      return { success: true }
    } catch (error) {
      this.rethrow(error, "Karya")
    }
  }

  async adminListPenutur(query: AdminListPenuturQueryDto) {
    const { page, limit, skip, take } = paginationArgs(query)
    const where: Prisma.PenuturWhereInput = query.q
      ? { nama: { contains: query.q, mode: "insensitive" } }
      : {}

    const [records, total] = await prisma.$transaction([
      prisma.penutur.findMany({
        where,
        include: penuturInclude,
        orderBy: { nama: "asc" },
        skip,
        take
      }),
      prisma.penutur.count({ where })
    ])

    return {
      success: true,
      data: records.map(toPenutur),
      ...paginationMeta(total, page, limit)
    }
  }

  async adminCreatePenutur(dto: CreatePenuturDto) {
    const slug = await this.uniquePenuturSlug(dto.slug ?? dto.nama)

    try {
      const penutur = await prisma.penutur.create({
        data: {
          nama: dto.nama,
          slug,
          bioSingkat: dto.bioSingkat ?? null,
          fotoUrl: dto.fotoUrl ?? null
        },
        include: penuturInclude
      })

      return { success: true, data: toPenutur(penutur) }
    } catch (error) {
      this.rethrow(error, "Penutur")
    }
  }

  async adminUpdatePenutur(id: string, dto: UpdatePenuturDto) {
    const existing = await prisma.penutur.findUnique({ where: { id } })

    if (!existing) {
      throw new NotFoundException("Penutur not found")
    }

    const slug = dto.slug
      ? await this.uniquePenuturSlug(dto.slug, id)
      : existing.slug

    try {
      const penutur = await prisma.penutur.update({
        where: { id },
        data: {
          ...(dto.nama !== undefined ? { nama: dto.nama } : {}),
          slug,
          ...(dto.bioSingkat !== undefined
            ? { bioSingkat: dto.bioSingkat }
            : {}),
          ...(dto.fotoUrl !== undefined ? { fotoUrl: dto.fotoUrl } : {})
        },
        include: penuturInclude
      })

      return { success: true, data: toPenutur(penutur) }
    } catch (error) {
      this.rethrow(error, "Penutur")
    }
  }

  async adminDeletePenutur(id: string) {
    try {
      await prisma.penutur.delete({ where: { id } })
      return { success: true }
    } catch (error) {
      this.rethrow(error, "Penutur")
    }
  }

  async adminListEdisi(query: ListEdisiQueryDto) {
    const { page, limit, skip, take } = paginationArgs(query)
    const [records, total] = await prisma.$transaction([
      prisma.edisi.findMany({
        include: edisiInclude,
        orderBy: { createdAt: "desc" },
        skip,
        take
      }),
      prisma.edisi.count()
    ])

    return {
      success: true,
      data: records.map(toEdisi),
      ...paginationMeta(total, page, limit)
    }
  }

  async adminCreateEdisi(dto: CreateEdisiDto) {
    const base =
      dto.slug ?? `edisi-${dto.nomorEdisi}-${dto.temaJudul}`
    const slug = await this.uniqueEdisiSlug(base)
    const status = dto.status ?? "DRAFT"

    try {
      const edisi = await prisma.edisi.create({
        data: {
          nomorEdisi: dto.nomorEdisi,
          temaJudul: dto.temaJudul,
          slug,
          status,
          tanggalTerbit: this.resolveTanggalTerbit(
            dto.tanggalTerbit,
            status,
            null
          )
        },
        include: edisiInclude
      })

      return { success: true, data: toEdisi(edisi) }
    } catch (error) {
      this.rethrow(error, "Edisi")
    }
  }

  async adminUpdateEdisi(id: string, dto: UpdateEdisiDto) {
    const existing = await prisma.edisi.findUnique({ where: { id } })

    if (!existing) {
      throw new NotFoundException("Edisi not found")
    }

    const status = dto.status ?? existing.status
    const slug = dto.slug
      ? await this.uniqueEdisiSlug(dto.slug, id)
      : existing.slug

    try {
      const edisi = await prisma.edisi.update({
        where: { id },
        data: {
          ...(dto.nomorEdisi !== undefined
            ? { nomorEdisi: dto.nomorEdisi }
            : {}),
          ...(dto.temaJudul !== undefined ? { temaJudul: dto.temaJudul } : {}),
          slug,
          status,
          tanggalTerbit: this.resolveTanggalTerbit(
            dto.tanggalTerbit,
            status,
            existing.tanggalTerbit
          )
        },
        include: edisiInclude
      })

      return { success: true, data: toEdisi(edisi) }
    } catch (error) {
      this.rethrow(error, "Edisi")
    }
  }

  async adminDeleteEdisi(id: string) {
    try {
      await prisma.edisi.delete({ where: { id } })
      return { success: true }
    } catch (error) {
      this.rethrow(error, "Edisi")
    }
  }

  async adminListBuku(query: AdminListBukuQueryDto) {
    const { page, limit, skip, take } = paginationArgs(query)
    const where: Prisma.BukuWhereInput = query.q
      ? {
          OR: [
            { judul: { contains: query.q, mode: "insensitive" } },
            { penulis: { contains: query.q, mode: "insensitive" } }
          ]
        }
      : {}

    const [records, total] = await prisma.$transaction([
      prisma.buku.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take
      }),
      prisma.buku.count({ where })
    ])

    return {
      success: true,
      data: records,
      ...paginationMeta(total, page, limit)
    }
  }

  async adminFindBuku(id: string) {
    const buku = await prisma.buku.findUnique({ where: { id } })

    if (!buku) {
      throw new NotFoundException("Buku not found")
    }

    return { success: true, data: buku }
  }

  async adminCreateBuku(dto: CreateBukuDto) {
    const slug = await this.uniqueBukuSlug(dto.slug ?? dto.judul)

    try {
      const buku = await prisma.buku.create({
        data: {
          judul: dto.judul,
          penulis: dto.penulis,
          slug,
          isbn: dto.isbn ?? null,
          tahunTerbit: dto.tahunTerbit ?? null,
          hargaAsliSoftCover: dto.hargaAsliSoftCover ?? null,
          hargaSoftCover: dto.hargaSoftCover ?? null,
          hargaAsliHardCover: dto.hargaAsliHardCover ?? null,
          hargaHardCover: dto.hargaHardCover ?? null,
          status: dto.status ?? "Telah Terbit",
          sinopsis: dto.sinopsis ?? null,
          sampulUrl: dto.sampulUrl ?? null,
          linkWhatsapp: dto.linkWhatsapp ?? null,
          linkShopee: dto.linkShopee ?? null,
          linkTokopedia: dto.linkTokopedia ?? null,
          linkTiktok: dto.linkTiktok ?? null
        }
      })

      return { success: true, data: buku }
    } catch (error) {
      this.rethrow(error, "Buku")
    }
  }

  async adminUpdateBuku(id: string, dto: UpdateBukuDto) {
    const existing = await prisma.buku.findUnique({ where: { id } })

    if (!existing) {
      throw new NotFoundException("Buku not found")
    }

    const slug = dto.slug
      ? await this.uniqueBukuSlug(dto.slug, id)
      : existing.slug

    try {
      const buku = await prisma.buku.update({
        where: { id },
        data: {
          ...this.bukuData(dto, true),
          slug
        }
      })

      return { success: true, data: buku }
    } catch (error) {
      this.rethrow(error, "Buku")
    }
  }

  async adminDeleteBuku(id: string) {
    try {
      await prisma.buku.delete({ where: { id } })
      return { success: true }
    } catch (error) {
      this.rethrow(error, "Buku")
    }
  }

  async adminListIlustrasi() {
    const records = await prisma.ilustrasi.findMany({
      include: galeriInclude,
      orderBy: { createdAt: "desc" }
    })

    return { success: true, data: records.map(toGaleri) }
  }

  async adminCreateIlustrasi(dto: CreateIlustrasiDto) {
    if (dto.ilustratorId) {
      await this.assertPenutur(dto.ilustratorId)
    }

    try {
      const ilustrasi = await prisma.ilustrasi.create({
        data: {
          url: dto.url,
          altText: dto.altText ?? null,
          ilustratorId: dto.ilustratorId ?? null
        },
        include: galeriInclude
      })

      return { success: true, data: toGaleri(ilustrasi) }
    } catch (error) {
      this.rethrow(error, "Ilustrasi")
    }
  }

  async adminUpdateIlustrasi(id: string, dto: UpdateIlustrasiDto) {
    const existing = await prisma.ilustrasi.findUnique({ where: { id } })

    if (!existing) {
      throw new NotFoundException("Ilustrasi not found")
    }

    if (dto.ilustratorId) {
      await this.assertPenutur(dto.ilustratorId)
    }

    try {
      const ilustrasi = await prisma.ilustrasi.update({
        where: { id },
        data: {
          ...(dto.url !== undefined ? { url: dto.url } : {}),
          ...(dto.altText !== undefined ? { altText: dto.altText } : {}),
          ...(dto.ilustratorId !== undefined
            ? {
                ilustrator: dto.ilustratorId
                  ? { connect: { id: dto.ilustratorId } }
                  : { disconnect: true }
              }
            : {})
        },
        include: galeriInclude
      })

      return { success: true, data: toGaleri(ilustrasi) }
    } catch (error) {
      this.rethrow(error, "Ilustrasi")
    }
  }

  async adminDeleteIlustrasi(id: string) {
    try {
      await prisma.ilustrasi.delete({ where: { id } })
      return { success: true }
    } catch (error) {
      this.rethrow(error, "Ilustrasi")
    }
  }

  private publicKaryaWhere(extra: Prisma.KaryaWhereInput): Prisma.KaryaWhereInput {
    return {
      AND: [
        {
          status: "PUBLISHED",
          OR: [{ edisiId: null }, { edisi: { status: "PUBLISHED" } }]
        },
        extra
      ]
    }
  }

  private async resolvePenuturId(
    penuturId?: string,
    penulis?: string,
    rubrik?: string
  ) {
    if (rubrik === "DARI_REDAKSI") {
      return null
    }

    if (penuturId) {
      await this.assertPenutur(penuturId)
      return penuturId
    }

    if (penulis) {
      const penutur = await prisma.penutur.findFirst({
        where: { nama: penulis },
        select: { id: true }
      })

      return penutur?.id ?? null
    }

    return null
  }

  private async assertPenutur(id: string) {
    const penutur = await prisma.penutur.findUnique({
      where: { id },
      select: { id: true }
    })

    if (!penutur) {
      throw new BadRequestException("Penutur not found")
    }
  }

  private async assertIlustrasi(id: string) {
    const ilustrasi = await prisma.ilustrasi.findUnique({
      where: { id },
      select: { id: true }
    })

    if (!ilustrasi) {
      throw new BadRequestException("Ilustrasi not found")
    }
  }

  private resolveTanggalTerbit(
    value: string | undefined,
    status: "DRAFT" | "PUBLISHED",
    existing: Date | null
  ) {
    if (value !== undefined) {
      return this.parseDate(value)
    }

    if (status === "PUBLISHED") {
      return existing ?? new Date()
    }

    return null
  }

  private parseDate(value: string) {
    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException("Invalid date")
    }

    return date
  }

  private bukuData(dto: CreateBukuDto | UpdateBukuDto, partial = false) {
    return {
      ...(dto.judul !== undefined ? { judul: dto.judul } : {}),
      ...(dto.penulis !== undefined ? { penulis: dto.penulis } : {}),
      ...(dto.isbn !== undefined ? { isbn: dto.isbn } : {}),
      ...(dto.tahunTerbit !== undefined
        ? { tahunTerbit: dto.tahunTerbit }
        : {}),
      ...(dto.hargaAsliSoftCover !== undefined
        ? { hargaAsliSoftCover: dto.hargaAsliSoftCover }
        : {}),
      ...(dto.hargaSoftCover !== undefined
        ? { hargaSoftCover: dto.hargaSoftCover }
        : {}),
      ...(dto.hargaAsliHardCover !== undefined
        ? { hargaAsliHardCover: dto.hargaAsliHardCover }
        : {}),
      ...(dto.hargaHardCover !== undefined
        ? { hargaHardCover: dto.hargaHardCover }
        : {}),
      ...(dto.status !== undefined ? { status: dto.status } : {}),
      ...(dto.sinopsis !== undefined ? { sinopsis: dto.sinopsis } : {}),
      ...(dto.sampulUrl !== undefined ? { sampulUrl: dto.sampulUrl } : {}),
      ...(dto.linkWhatsapp !== undefined
        ? { linkWhatsapp: dto.linkWhatsapp }
        : {}),
      ...(dto.linkShopee !== undefined ? { linkShopee: dto.linkShopee } : {}),
      ...(dto.linkTokopedia !== undefined
        ? { linkTokopedia: dto.linkTokopedia }
        : {}),
      ...(dto.linkTiktok !== undefined ? { linkTiktok: dto.linkTiktok } : {}),
      ...(!partial && dto.status === undefined
        ? { status: "Telah Terbit" }
        : {})
    }
  }

  private async uniqueKaryaSlug(value: string, excludeId?: string) {
    return this.uniqueSlug(value, "karya", async (slug) =>
      Boolean(
        await prisma.karya.findFirst({
          where: {
            slug,
            ...(excludeId ? { id: { not: excludeId } } : {})
          },
          select: { id: true }
        })
      )
    )
  }

  private async uniquePenuturSlug(value: string, excludeId?: string) {
    return this.uniqueSlug(value, "penutur", async (slug) =>
      Boolean(
        await prisma.penutur.findFirst({
          where: {
            slug,
            ...(excludeId ? { id: { not: excludeId } } : {})
          },
          select: { id: true }
        })
      )
    )
  }

  private async uniqueEdisiSlug(value: string, excludeId?: string) {
    return this.uniqueSlug(value, "edisi", async (slug) =>
      Boolean(
        await prisma.edisi.findFirst({
          where: {
            slug,
            ...(excludeId ? { id: { not: excludeId } } : {})
          },
          select: { id: true }
        })
      )
    )
  }

  private async uniqueBukuSlug(value: string, excludeId?: string) {
    return this.uniqueSlug(value, "buku", async (slug) =>
      Boolean(
        await prisma.buku.findFirst({
          where: {
            slug,
            ...(excludeId ? { id: { not: excludeId } } : {})
          },
          select: { id: true }
        })
      )
    )
  }

  private async uniqueSlug(
    value: string,
    fallback: string,
    exists: (slug: string) => Promise<boolean>
  ) {
    const base =
      slugify(value, {
        lower: true,
        strict: true,
        trim: true
      }) || `${fallback}-${Date.now()}`

    let candidate = base
    let suffix = 2

    while (await exists(candidate)) {
      candidate = `${base}-${suffix}`
      suffix += 1
    }

    return candidate
  }

  private rethrow(error: unknown, entity: string): never {
    const code = (error as { code?: string }).code

    if (code === "P2002") {
      throw new ConflictException(`${entity} already exists`)
    }

    if (code === "P2003") {
      throw new BadRequestException(
        `${entity} is still referenced by other data`
      )
    }

    if (code === "P2025") {
      throw new NotFoundException(`${entity} not found`)
    }

    throw error
  }
}
