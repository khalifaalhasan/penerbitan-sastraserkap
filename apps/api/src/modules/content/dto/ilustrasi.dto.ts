import { PartialType } from "@nestjs/swagger"
import { IsOptional, IsString, IsUUID } from "class-validator"

export class CreateIlustrasiDto {
  @IsString()
  url!: string

  @IsOptional()
  @IsString()
  altText?: string

  @IsOptional()
  @IsUUID()
  ilustratorId?: string
}

export class UpdateIlustrasiDto extends PartialType(CreateIlustrasiDto) {}
