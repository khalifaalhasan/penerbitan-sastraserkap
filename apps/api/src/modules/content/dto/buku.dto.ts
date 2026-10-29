import { PartialType } from "@nestjs/swagger"
import { Type } from "class-transformer"
import {
  IsInt,
  IsOptional,
  IsString,
  Length,
  Matches,
  Min
} from "class-validator"

export class CreateBukuDto {
  @IsString()
  @Length(1, 300)
  judul!: string

  @IsString()
  @Length(1, 300)
  penulis!: string

  @IsOptional()
  @IsString()
  isbn?: string

  @IsOptional()
  @IsString()
  tahunTerbit?: string

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  hargaAsliSoftCover?: number

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  hargaSoftCover?: number

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  hargaAsliHardCover?: number

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  hargaHardCover?: number

  @IsOptional()
  @IsString()
  status?: string

  @IsOptional()
  @IsString()
  @Length(1, 100_000)
  sinopsis?: string

  @IsOptional()
  @IsString()
  sampulUrl?: string

  @IsOptional()
  @IsString()
  linkWhatsapp?: string

  @IsOptional()
  @IsString()
  linkShopee?: string

  @IsOptional()
  @IsString()
  linkTokopedia?: string

  @IsOptional()
  @IsString()
  linkTiktok?: string

  @IsOptional()
  @IsString()
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: "slug must be lowercase alphanumeric with hyphens"
  })
  slug?: string
}

export class UpdateBukuDto extends PartialType(CreateBukuDto) {}
