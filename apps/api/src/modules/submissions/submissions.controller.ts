import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query
} from "@nestjs/common"
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger"
import { Roles, Session, type UserSession } from "@thallesp/nestjs-better-auth"

import { ListSubmissionsQueryDto } from "./dto/list-submissions-query.dto"
import {
  CreateSubmissionDto,
  ResubmitSubmissionDto,
  UpdateDraftSubmissionDto
} from "./dto/submission.dto"
import { UpdateSubmissionStatusDto } from "./dto/update-status.dto"
import { SubmissionsService } from "./submissions.service"

function currentUser(session: UserSession) {
  return {
    id: session.user.id,
    name: session.user.name,
    role: Array.isArray(session.user.role)
      ? (session.user.role[0] ?? "USER")
      : (session.user.role ?? "USER")
  }
}

@ApiTags("Submissions")
@ApiBearerAuth()
@Controller("api/v1/submissions")
export class SubmissionsController {
  constructor(private readonly submissionsService: SubmissionsService) {}

  @Get()
  list(
    @Session() session: UserSession,
    @Query() query: ListSubmissionsQueryDto
  ) {
    return this.submissionsService.list(currentUser(session), query)
  }

  @Get(":id")
  findOne(
    @Session() session: UserSession,
    @Param("id", new ParseUUIDPipe()) id: string
  ) {
    return this.submissionsService.findOne(currentUser(session), id)
  }

  @Post()
  @Roles(["USER"])
  create(@Session() session: UserSession, @Body() dto: CreateSubmissionDto) {
    return this.submissionsService.create(currentUser(session), dto)
  }

  @Patch(":id")
  @Roles(["USER"])
  updateDraft(
    @Session() session: UserSession,
    @Param("id", new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateDraftSubmissionDto
  ) {
    return this.submissionsService.updateDraft(currentUser(session), id, dto)
  }

  @Post(":id/resubmit")
  @Roles(["USER"])
  resubmit(
    @Session() session: UserSession,
    @Param("id", new ParseUUIDPipe()) id: string,
    @Body() dto: ResubmitSubmissionDto
  ) {
    return this.submissionsService.resubmit(currentUser(session), id, dto)
  }

  @Patch(":id/status")
  @Roles(["ADMIN"])
  updateStatus(
    @Session() session: UserSession,
    @Param("id", new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateSubmissionStatusDto
  ) {
    return this.submissionsService.updateStatus(currentUser(session), id, dto)
  }
}
