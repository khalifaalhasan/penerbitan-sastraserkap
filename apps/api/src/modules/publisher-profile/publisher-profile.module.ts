import { Module } from "@nestjs/common"

import { PublisherProfileController } from "./publisher-profile.controller"
import { PublisherProfileService } from "./publisher-profile.service"

@Module({
  controllers: [PublisherProfileController],
  providers: [PublisherProfileService]
})
export class PublisherProfileModule {}
