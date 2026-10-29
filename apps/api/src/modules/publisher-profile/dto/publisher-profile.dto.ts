import { PartialType } from "@nestjs/swagger"
import { IsEmail, IsOptional, IsString, IsUrl, Length } from "class-validator"

export class CreatePublisherProfileDto {
  @IsString()
  @Length(2, 150)
  name!: string

  @IsString()
  @Length(10, 10_000)
  about!: string

  @IsOptional()
  @IsString()
  @Length(1, 10_000)
  vision?: string

  @IsOptional()
  @IsString()
  @Length(1, 10_000)
  mission?: string

  @IsEmail()
  contactEmail!: string

  @IsOptional()
  @IsString()
  @Length(6, 30)
  contactPhone?: string

  @IsOptional()
  @IsString()
  @Length(1, 1_000)
  address?: string

  @IsOptional()
  @IsUrl({
    require_protocol: true,
    require_tld: false,
    protocols: ["http", "https"]
  })
  logoUrl?: string
}

export class UpdatePublisherProfileDto extends PartialType(
  CreatePublisherProfileDto
) {}
