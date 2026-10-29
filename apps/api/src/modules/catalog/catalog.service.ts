import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException
} from "@nestjs/common"

import type { Prisma } from "../../generated/prisma/client"
import { prisma } from "../../prisma/client"
import {
  catalogInclude,
  toCatalogDetail,
  toCatalogSummary
} from "./catalog.mapper"
import { ListCatalogQueryDto } from "./dto/list-catalog-query.dto"
import { UpdateCatalogDto } from "./dto/update-catalog.dto"

@Injectable()
export class CatalogService {
  async list(query: ListCatalogQueryDto) {
    const page = query.page ?? 1
    const limit = query.limit ?? 10

    const where: Prisma.CatalogEntryWhereInput = {
      isPublished: true,
      submission: {
        ...(query.type ? { type: query.type } : {}),
        ...(query.q
          ? {
              title: {
                contains: query.q,
                mode: "insensitive"
              }
            }
          : {})
      }
    }

    const [records, total] = await prisma.$transaction([
      prisma.catalogEntry.findMany({
        where,
        include: catalogInclude,
        orderBy: {
          publishedAt: "desc"
        },
        skip: (page - 1) * limit,
        take: limit
      }),
      prisma.catalogEntry.count({ where })
    ])

    return {
      data: records.map(toCatalogSummary),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    }
  }

  async findBySlug(slug: string) {
    const entry = await prisma.catalogEntry.findFirst({
      where: {
        slug,
        isPublished: true
      },
      include: catalogInclude
    })

    if (!entry) {
      throw new NotFoundException("Catalog entry not found")
    }

    return toCatalogDetail(entry)
  }

  async update(id: string, dto: UpdateCatalogDto) {
    if (dto.slug === undefined && dto.coverImageUrl === undefined) {
      throw new BadRequestException("No fields to update")
    }

    const existing = await prisma.catalogEntry.findUnique({
      where: { id }
    })

    if (!existing) {
      throw new NotFoundException("Catalog entry not found")
    }

    if (dto.slug && dto.slug !== existing.slug) {
      const duplicate = await prisma.catalogEntry.findUnique({
        where: { slug: dto.slug },
        select: { id: true }
      })

      if (duplicate) {
        throw new ConflictException("slug is already used by another entry")
      }
    }

    const updated = await prisma.catalogEntry.update({
      where: { id },
      data: {
        ...(dto.slug !== undefined ? { slug: dto.slug } : {}),
        ...(dto.coverImageUrl !== undefined
          ? { coverImageUrl: dto.coverImageUrl }
          : {})
      },
      include: catalogInclude
    })

    return toCatalogDetail(updated)
  }
}
