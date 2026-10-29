import { PartialType } from "@nestjs/swagger"
import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  Length,
  Matches
} from "class-validator"

import { Status } from "../../../generated/prisma/client"

export class CreateEdisiDto {
  @IsString()
  @Length(1, 100)
  nomorEdisi!: string

  @IsString()
  @Length(1, 300)
  temaJudul!: string

  @IsOptional()
  @IsString()
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: "slug must be lowercase alphanumeric with hyphens"
  })
  slug?: string

  @IsOptional()
  @IsEnum(Status)
  status?: Status

  @IsOptional()
  @IsDateString()
  tanggalTerbit?: string
}

export class UpdateEdisiDto extends PartialType(CreateEdisiDto) {}
