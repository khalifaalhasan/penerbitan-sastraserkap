import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Query
} from "@nestjs/common"
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger"
import { AllowAnonymous, Roles } from "@thallesp/nestjs-better-auth"

import { CatalogService } from "./catalog.service"
import { ListCatalogQueryDto } from "./dto/list-catalog-query.dto"
import { UpdateCatalogDto } from "./dto/update-catalog.dto"

@ApiTags("Catalog")
@Controller("api/v1/catalog")
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get()
  @AllowAnonymous()
  list(@Query() query: ListCatalogQueryDto) {
    return this.catalogService.list(query)
  }

  @Get(":slug")
  @AllowAnonymous()
  findBySlug(@Param("slug") slug: string) {
    return this.catalogService.findBySlug(slug)
  }

  @Patch(":id")
  @Roles(["ADMIN"])
  @ApiBearerAuth()
  update(
    @Param("id", new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateCatalogDto
  ) {
    return this.catalogService.update(id, dto)
  }
}
