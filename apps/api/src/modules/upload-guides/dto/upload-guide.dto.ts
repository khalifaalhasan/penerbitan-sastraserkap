import { PartialType } from "@nestjs/swagger"
import { IsEnum, IsOptional, IsString, Length } from "class-validator"

import { GuideType } from "../../../generated/prisma/client"

export class ListUploadGuidesQueryDto {
  @IsOptional()
  @IsEnum(GuideType)
  type?: GuideType
}

export class CreateUploadGuideDto {
  @IsEnum(GuideType)
  type!: GuideType

  @IsString()
  @Length(10, 100_000)
  content!: string
}

export class UpdateUploadGuideDto extends PartialType(CreateUploadGuideDto) {}
