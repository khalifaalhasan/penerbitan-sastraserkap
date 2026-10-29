import { Body, Controller, Get, Patch } from "@nestjs/common"
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger"
import { AllowAnonymous, Roles } from "@thallesp/nestjs-better-auth"

import { UpdatePublisherProfileDto } from "./dto/publisher-profile.dto"
import { PublisherProfileService } from "./publisher-profile.service"

@ApiTags("Publisher Profile")
@Controller("api/v1/publisher-profile")
export class PublisherProfileController {
  constructor(
    private readonly publisherProfileService: PublisherProfileService
  ) {}

  @Get()
  @AllowAnonymous()
  get() {
    return this.publisherProfileService.get()
  }

  @Patch()
  @Roles(["ADMIN"])
  @ApiBearerAuth()
  update(@Body() dto: UpdatePublisherProfileDto) {
    return this.publisherProfileService.update(dto)
  }
}
