import { IsOptional, IsUrl, Matches } from "class-validator"

export class UpdateCatalogDto {
  @IsOptional()
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: "slug must be lowercase alphanumeric with hyphens"
  })
  slug?: string

  @IsOptional()
  @IsUrl({
    require_protocol: true,
    require_tld: false,
    protocols: ["http", "https"]
  })
  coverImageUrl?: string
}
