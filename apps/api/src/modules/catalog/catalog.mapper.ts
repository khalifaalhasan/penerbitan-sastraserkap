import type { Prisma } from "../../generated/prisma/client"
import { authorName, typeDetail } from "../submissions/submission.mapper"

export const catalogInclude = {
  submission: {
    include: {
      author: {
        select: {
          id: true,
          name: true
        }
      },
      sastraDetail: true,
      puisiDetail: true
    }
  }
} satisfies Prisma.CatalogEntryInclude

export type CatalogRecord = Prisma.CatalogEntryGetPayload<{
  include: typeof catalogInclude
}>

export function toCatalogSummary(entry: CatalogRecord) {
  return {
    id: entry.id,
    slug: entry.slug,
    title: entry.submission.title,
    type: entry.submission.type,
    coverImageUrl: entry.coverImageUrl,
    authorName: authorName(entry.submission),
    detail: typeDetail(entry.submission),
    publishedAt: entry.publishedAt
  }
}

export function toCatalogDetail(entry: CatalogRecord) {
  return {
    ...toCatalogSummary(entry),
    description: entry.submission.description,
    author: entry.submission.author
  }
}
