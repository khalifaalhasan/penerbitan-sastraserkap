import {
  BadRequestException,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UploadedFile,
  UseInterceptors
} from "@nestjs/common"
import { FileInterceptor } from "@nestjs/platform-express"
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from "@nestjs/swagger"
import { Roles, Session, type UserSession } from "@thallesp/nestjs-better-auth"

import { assertFileSignature } from "./file-validation"
import { S3Service } from "./s3.service"

const MAX_FILE_SIZE = 20 * 1024 * 1024

const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/jpeg",
  "image/png",
  "image/webp"
])

@ApiTags("Files")
@ApiBearerAuth()
@Controller("api/v1/files")
export class FilesController {
  constructor(private readonly s3Service: S3Service) {}

  @Post("upload")
  @HttpCode(HttpStatus.OK)
  @Roles(["USER", "ADMIN"])
  @ApiConsumes("multipart/form-data")
  @ApiBody({
    schema: {
      type: "object",
      properties: {
        file: {
          type: "string",
          format: "binary"
        }
      },
      required: ["file"]
    }
  })
  @UseInterceptors(
    FileInterceptor("file", {
      limits: {
        fileSize: MAX_FILE_SIZE
      },
      fileFilter: (_request, file, callback) => {
        if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
          callback(
            new BadRequestException(
              "Unsupported file type. Allowed: PDF, DOC, DOCX, JPEG, PNG, WEBP"
            ),
            false
          )
          return
        }

        callback(null, true)
      }
    })
  )
  async upload(
    @Session() session: UserSession,
    @UploadedFile() file?: Express.Multer.File
  ) {
    if (!file) {
      throw new BadRequestException("File is required")
    }

    assertFileSignature(file)

    return this.s3Service.upload(file, session.user.id)
  }
}
