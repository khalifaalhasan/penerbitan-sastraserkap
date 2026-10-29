import { Module } from "@nestjs/common"

import { UploadGuidesController } from "./upload-guides.controller"
import { UploadGuidesService } from "./upload-guides.service"

@Module({
  controllers: [UploadGuidesController],
  providers: [UploadGuidesService]
})
export class UploadGuidesModule {}
