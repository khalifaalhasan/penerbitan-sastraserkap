import { PartialType } from "@nestjs/swagger"
import {
  IsOptional,
  IsString,
  Length,
  Matches
} from "class-validator"

export class CreatePenuturDto {
  @IsString()
  @Length(1, 200)
  nama!: string

  @IsOptional()
  @IsString()
  @Length(1, 10_000)
  bioSingkat?: string

  @IsOptional()
  @IsString()
  fotoUrl?: string

  @IsOptional()
  @IsString()
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: "slug must be lowercase alphanumeric with hyphens"
  })
  slug?: string
}

export class UpdatePenuturDto extends PartialType(CreatePenuturDto) {}
