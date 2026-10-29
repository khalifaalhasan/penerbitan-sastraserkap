import { PartialType } from "@nestjs/swagger"
import { Type } from "class-transformer"
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  Length,
  Min,
  ValidateNested
} from "class-validator"

import { SubmissionType } from "../../../generated/prisma/client"

export class AuthorBioDto {
  @IsOptional()
  @IsString()
  @Length(1, 120)
  penName?: string

  @IsOptional()
  @IsString()
  @Length(1, 2_000)
  bio?: string

  @IsOptional()
  @IsString()
  @Length(6, 30)
  phone?: string
}

export class SastraDetailDto {
  @IsString()
  @IsNotEmpty()
  genre!: string

  @Type(() => Number)
  @IsInt()
  @Min(1)
  pageCount!: number

  @IsOptional()
  @IsString()
  language?: string

  @IsOptional()
  @IsString()
  isbn?: string
}

export class PuisiDetailDto {
  @IsString()
  @IsNotEmpty()
  theme!: string

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  stanzaCount?: number

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  wordCount?: number
}

export class CreateSubmissionDto {
  @IsString()
  @Length(3, 200)
  title!: string

  @IsString()
  @Length(10, 10_000)
  description!: string

  @IsEnum(SubmissionType)
  type!: SubmissionType

  @IsOptional()
  @IsBoolean()
  isDraft?: boolean

  @IsOptional()
  @IsUrl({
    require_protocol: true,
    require_tld: false,
    protocols: ["http", "https"]
  })
  fileUrl?: string

  @IsOptional()
  @IsString()
  @Length(1, 255)
  fileName?: string

  @IsOptional()
  @ValidateNested()
  @Type(() => AuthorBioDto)
  authorBio?: AuthorBioDto

  @IsOptional()
  @ValidateNested()
  @Type(() => SastraDetailDto)
  sastraDetail?: SastraDetailDto

  @IsOptional()
  @ValidateNested()
  @Type(() => PuisiDetailDto)
  puisiDetail?: PuisiDetailDto
}

export class UpdateDraftSubmissionDto extends PartialType(
  CreateSubmissionDto
) {}

export class ResubmitSubmissionDto {
  @IsUrl({
    require_protocol: true,
    require_tld: false,
    protocols: ["http", "https"]
  })
  fileUrl!: string

  @IsString()
  @Length(1, 255)
  fileName!: string

  @IsOptional()
  @IsString()
  @Length(1, 5_000)
  note?: string
}
