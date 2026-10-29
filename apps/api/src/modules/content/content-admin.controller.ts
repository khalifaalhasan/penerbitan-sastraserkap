import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query
} from "@nestjs/common"
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger"
import { Roles } from "@thallesp/nestjs-better-auth"

import { ContentService } from "./content.service"
import { CreateBukuDto, UpdateBukuDto } from "./dto/buku.dto"
import {
  AdminListBukuQueryDto,
  AdminListKaryaQueryDto,
  AdminListPenuturQueryDto,
  ListEdisiQueryDto
} from "./dto/content-query.dto"
import { CreateEdisiDto, UpdateEdisiDto } from "./dto/edisi.dto"
import {
  CreateIlustrasiDto,
  UpdateIlustrasiDto
} from "./dto/ilustrasi.dto"
import { CreateKaryaDto, UpdateKaryaDto } from "./dto/karya.dto"
import { CreatePenuturDto, UpdatePenuturDto } from "./dto/penutur.dto"

@ApiTags("Content Admin")
@ApiBearerAuth()
@Roles(["ADMIN"])
@Controller("api/v1/content/admin")
export class ContentAdminController {
  constructor(private readonly contentService: ContentService) {}

  @Get("dashboard")
  dashboard() {
    return this.contentService.adminDashboard()
  }

  @Get("karya")
  listKarya(@Query() query: AdminListKaryaQueryDto) {
    return this.contentService.adminListKarya(query)
  }

  @Get("karya/:id")
  findKarya(@Param("id", new ParseUUIDPipe()) id: string) {
    return this.contentService.adminFindKarya(id)
  }

  @Post("karya")
  createKarya(@Body() dto: CreateKaryaDto) {
    return this.contentService.adminCreateKarya(dto)
  }

  @Patch("karya/:id")
  updateKarya(
    @Param("id", new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateKaryaDto
  ) {
    return this.contentService.adminUpdateKarya(id, dto)
  }

  @Delete("karya/:id")
  removeKarya(@Param("id", new ParseUUIDPipe()) id: string) {
    return this.contentService.adminDeleteKarya(id)
  }

  @Get("penutur")
  listPenutur(@Query() query: AdminListPenuturQueryDto) {
    return this.contentService.adminListPenutur(query)
  }

  @Post("penutur")
  createPenutur(@Body() dto: CreatePenuturDto) {
    return this.contentService.adminCreatePenutur(dto)
  }

  @Patch("penutur/:id")
  updatePenutur(
    @Param("id", new ParseUUIDPipe()) id: string,
    @Body() dto: UpdatePenuturDto
  ) {
    return this.contentService.adminUpdatePenutur(id, dto)
  }

  @Delete("penutur/:id")
  removePenutur(@Param("id", new ParseUUIDPipe()) id: string) {
    return this.contentService.adminDeletePenutur(id)
  }

  @Get("edisi")
  listEdisi(@Query() query: ListEdisiQueryDto) {
    return this.contentService.adminListEdisi(query)
  }

  @Post("edisi")
  createEdisi(@Body() dto: CreateEdisiDto) {
    return this.contentService.adminCreateEdisi(dto)
  }

  @Patch("edisi/:id")
  updateEdisi(
    @Param("id", new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateEdisiDto
  ) {
    return this.contentService.adminUpdateEdisi(id, dto)
  }

  @Delete("edisi/:id")
  removeEdisi(@Param("id", new ParseUUIDPipe()) id: string) {
    return this.contentService.adminDeleteEdisi(id)
  }

  @Get("buku")
  listBuku(@Query() query: AdminListBukuQueryDto) {
    return this.contentService.adminListBuku(query)
  }

  @Get("buku/:id")
  findBuku(@Param("id", new ParseUUIDPipe()) id: string) {
    return this.contentService.adminFindBuku(id)
  }

  @Post("buku")
  createBuku(@Body() dto: CreateBukuDto) {
    return this.contentService.adminCreateBuku(dto)
  }

  @Patch("buku/:id")
  updateBuku(
    @Param("id", new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateBukuDto
  ) {
    return this.contentService.adminUpdateBuku(id, dto)
  }

  @Delete("buku/:id")
  removeBuku(@Param("id", new ParseUUIDPipe()) id: string) {
    return this.contentService.adminDeleteBuku(id)
  }

  @Get("ilustrasi")
  listIlustrasi() {
    return this.contentService.adminListIlustrasi()
  }

  @Post("ilustrasi")
  createIlustrasi(@Body() dto: CreateIlustrasiDto) {
    return this.contentService.adminCreateIlustrasi(dto)
  }

  @Patch("ilustrasi/:id")
  updateIlustrasi(
    @Param("id", new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateIlustrasiDto
  ) {
    return this.contentService.adminUpdateIlustrasi(id, dto)
  }

  @Delete("ilustrasi/:id")
  removeIlustrasi(@Param("id", new ParseUUIDPipe()) id: string) {
    return this.contentService.adminDeleteIlustrasi(id)
  }
}
