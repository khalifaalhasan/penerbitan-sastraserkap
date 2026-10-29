import { IsEnum, IsOptional, IsString } from "class-validator"

import { PaginationQueryDto } from "../../../common/dto/pagination-query.dto"
import {
  SubmissionStatus,
  SubmissionType
} from "../../../generated/prisma/client"

export class ListSubmissionsQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsEnum(SubmissionStatus)
  status?: SubmissionStatus

  @IsOptional()
  @IsEnum(SubmissionType)
  type?: SubmissionType

  @IsOptional()
  @IsString()
  q?: string

  @IsOptional()
  @IsString()
  userId?: string
}
