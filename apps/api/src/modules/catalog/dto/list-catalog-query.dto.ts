import { IsEnum, IsOptional, IsString } from "class-validator"

import { PaginationQueryDto } from "../../../common/dto/pagination-query.dto"
import { SubmissionType } from "../../../generated/prisma/client"

export class ListCatalogQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsEnum(SubmissionType)
  type?: SubmissionType

  @IsOptional()
  @IsString()
  q?: string
}
