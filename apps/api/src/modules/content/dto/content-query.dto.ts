import { Type } from "class-transformer"
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min
} from "class-validator"

import { PaginationQueryDto } from "../../../common/dto/pagination-query.dto"
import { Rubrik, Status } from "../../../generated/prisma/client"

export class ListKaryaQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsEnum(Rubrik)
  rubrik?: Rubrik

  @IsOptional()
  @IsString()
  q?: string
}

export class ListEdisiQueryDto extends PaginationQueryDto {}

export class ListBukuQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  q?: string
}

export class SearchQueryDto {
  @IsString()
  q!: string
}

export class ListGaleriQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 30
}

export class AdminListKaryaQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsEnum(Status)
  status?: Status

  @IsOptional()
  @IsEnum(Rubrik)
  rubrik?: Rubrik

  @IsOptional()
  @IsString()
  q?: string
}

export class AdminListPenuturQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  q?: string
}

export class AdminListBukuQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  q?: string
}
