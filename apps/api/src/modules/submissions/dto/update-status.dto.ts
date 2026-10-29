import { ApiProperty } from "@nestjs/swagger"
import { IsEnum, IsOptional, IsString, Length } from "class-validator"

import { SubmissionStatus } from "../../../generated/prisma/client"

export class UpdateSubmissionStatusDto {
  @ApiProperty({ enum: SubmissionStatus })
  @IsEnum(SubmissionStatus)
  status!: SubmissionStatus

  @IsOptional()
  @IsString()
  @Length(1, 5_000)
  note?: string
}
