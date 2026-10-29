import {
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
  Query
} from "@nestjs/common"
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger"
import { Session, type UserSession } from "@thallesp/nestjs-better-auth"

import {
  paginationArgs,
  paginationMeta
} from "../../common/dto/pagination-query.dto"
import { ListNotificationsQueryDto } from "./dto/list-notifications-query.dto"
import { NotificationsService } from "./notifications.service"

@ApiTags("Notifications")
@ApiBearerAuth()
@Controller("api/v1/notifications")
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  async list(
    @Session() session: UserSession,
    @Query() query: ListNotificationsQueryDto
  ) {
    const { page, limit, skip, take } = paginationArgs(query)
    const result = await this.notificationsService.list(
      session.user.id,
      { page, limit, skip, take },
      query.isRead
    )

    return {
      data: result.data,
      meta: paginationMeta(result.meta.total, page, limit)
    }
  }

  @Patch(":id/read")
  async markAsRead(
    @Session() session: UserSession,
    @Param("id", new ParseUUIDPipe()) id: string
  ) {
    const notification = await this.notificationsService.markAsRead(
      session.user.id,
      id
    )

    if (!notification) {
      throw new NotFoundException("Notification not found")
    }

    return notification
  }
}
