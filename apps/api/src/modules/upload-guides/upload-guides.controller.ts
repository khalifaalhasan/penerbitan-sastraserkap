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
import {
  AllowAnonymous,
  Roles,
  Session,
  type UserSession
} from "@thallesp/nestjs-better-auth"

import {
  CreateUploadGuideDto,
  ListUploadGuidesQueryDto,
  UpdateUploadGuideDto
} from "./dto/upload-guide.dto"
import { UploadGuidesService } from "./upload-guides.service"

@ApiTags("Upload Guides")
@Controller("api/v1/upload-guides")
export class UploadGuidesController {
  constructor(private readonly uploadGuidesService: UploadGuidesService) {}

  @Get()
  @AllowAnonymous()
  list(@Query() query: ListUploadGuidesQueryDto) {
    return this.uploadGuidesService.list(query)
  }

  @Post()
  @Roles(["ADMIN"])
  @ApiBearerAuth()
  create(@Session() session: UserSession, @Body() dto: CreateUploadGuideDto) {
    return this.uploadGuidesService.create(session.user.id, dto)
  }

  @Patch(":id")
  @Roles(["ADMIN"])
  @ApiBearerAuth()
  update(
    @Session() session: UserSession,
    @Param("id", new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateUploadGuideDto
  ) {
    return this.uploadGuidesService.update(id, session.user.id, dto)
  }

  @Delete(":id")
  @Roles(["ADMIN"])
  @ApiBearerAuth()
  remove(@Param("id", new ParseUUIDPipe()) id: string) {
    return this.uploadGuidesService.remove(id)
  }
}
