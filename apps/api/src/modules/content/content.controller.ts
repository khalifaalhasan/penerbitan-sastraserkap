import { Controller, Get, Param, Query } from "@nestjs/common"
import { ApiTags } from "@nestjs/swagger"
import { AllowAnonymous } from "@thallesp/nestjs-better-auth"

import { ContentService } from "./content.service"
import {
  ListBukuQueryDto,
  ListEdisiQueryDto,
  ListGaleriQueryDto,
  ListKaryaQueryDto,
  SearchQueryDto
} from "./dto/content-query.dto"

@ApiTags("Content")
@Controller("api/v1/content")
export class ContentController {
  constructor(private readonly contentService: ContentService) {}

  @Get("karya")
  @AllowAnonymous()
  listKarya(@Query() query: ListKaryaQueryDto) {
    return this.contentService.listKarya(query)
  }

  @Get("karya/:slug")
  @AllowAnonymous()
  findKarya(@Param("slug") slug: string) {
    return this.contentService.findKaryaBySlug(slug)
  }

  @Get("edisi")
  @AllowAnonymous()
  listEdisi(@Query() query: ListEdisiQueryDto) {
    return this.contentService.listEdisi(query)
  }

  @Get("edisi/:slug")
  @AllowAnonymous()
  findEdisi(@Param("slug") slug: string, @Query() query: ListEdisiQueryDto) {
    return this.contentService.findEdisiBySlug(slug, query.page ?? 1)
  }

  @Get("penutur")
  @AllowAnonymous()
  listPenutur() {
    return this.contentService.listPenutur()
  }

  @Get("penutur/:slug")
  @AllowAnonymous()
  findPenutur(@Param("slug") slug: string) {
    return this.contentService.findPenuturBySlug(slug)
  }

  @Get("buku")
  @AllowAnonymous()
  listBuku(@Query() query: ListBukuQueryDto) {
    return this.contentService.listBuku(query)
  }

  @Get("buku/:slug")
  @AllowAnonymous()
  findBuku(@Param("slug") slug: string) {
    return this.contentService.findBukuBySlug(slug)
  }

  @Get("search")
  @AllowAnonymous()
  search(@Query() query: SearchQueryDto) {
    return this.contentService.search(query)
  }

  @Get("galeri")
  @AllowAnonymous()
  galeri(@Query() query: ListGaleriQueryDto) {
    return this.contentService.galeri(query)
  }
}
