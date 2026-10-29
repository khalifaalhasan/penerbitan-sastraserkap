import { PartialType } from "@nestjs/swagger"
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  Matches
} from "class-validator"

import { Rubrik, Status } from "../../../generated/prisma/client"

export class CreateKaryaDto {
  @IsString()
  @Length(1, 300)
  judul!: string

  @IsString()
  @Length(1, 500_000)
  isiKarya!: string

  @IsEnum(Rubrik)
  rubrik!: Rubrik

  @IsOptional()
  @IsString()
  @Length(1, 200)
  penulis?: string

  @IsOptional()
  @IsUUID()
  penuturId?: string

  @IsOptional()
  @IsUUID()
  edisiId?: string

  @IsOptional()
  @IsUUID()
  ilustrasiId?: string

  @IsOptional()
  @IsString()
  ilustrasiUrl?: string

  @IsOptional()
  @IsEnum(Status)
  status?: Status

  @IsOptional()
  @IsDateString()
  tanggalTerbit?: string

  @IsOptional()
  @IsString()
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: "slug must be lowercase alphanumeric with hyphens"
  })
  slug?: string
}

export class UpdateKaryaDto extends PartialType(CreateKaryaDto) {
  @IsOptional()
  @IsBoolean()
  hapusGambarLama?: boolean
}
