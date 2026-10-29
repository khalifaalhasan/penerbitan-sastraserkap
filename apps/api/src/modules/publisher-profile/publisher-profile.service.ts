import {
  BadRequestException,
  Injectable,
  NotFoundException
} from "@nestjs/common"

import { prisma } from "../../prisma/client"
import { UpdatePublisherProfileDto } from "./dto/publisher-profile.dto"

const PROFILE_ID = "singleton"

@Injectable()
export class PublisherProfileService {
  async get() {
    const profile = await prisma.publisherProfile.findUnique({
      where: { id: PROFILE_ID }
    })

    if (!profile) {
      throw new NotFoundException("Publisher profile has not been configured")
    }

    return profile
  }

  async update(dto: UpdatePublisherProfileDto) {
    const existing = await prisma.publisherProfile.findUnique({
      where: { id: PROFILE_ID }
    })

    if (!existing) {
      if (!dto.name || !dto.about || !dto.contactEmail) {
        throw new BadRequestException(
          "name, about, and contactEmail are required to create the publisher profile"
        )
      }

      return prisma.publisherProfile.create({
        data: {
          id: PROFILE_ID,
          name: dto.name,
          about: dto.about,
          contactEmail: dto.contactEmail,
          vision: dto.vision,
          mission: dto.mission,
          contactPhone: dto.contactPhone,
          address: dto.address,
          logoUrl: dto.logoUrl
        }
      })
    }

    if (Object.keys(dto).length === 0) {
      throw new BadRequestException("No fields to update")
    }

    return prisma.publisherProfile.update({
      where: { id: PROFILE_ID },
      data: {
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.about !== undefined ? { about: dto.about } : {}),
        ...(dto.vision !== undefined ? { vision: dto.vision } : {}),
        ...(dto.mission !== undefined ? { mission: dto.mission } : {}),
        ...(dto.contactEmail !== undefined
          ? { contactEmail: dto.contactEmail }
          : {}),
        ...(dto.contactPhone !== undefined
          ? { contactPhone: dto.contactPhone }
          : {}),
        ...(dto.address !== undefined ? { address: dto.address } : {}),
        ...(dto.logoUrl !== undefined ? { logoUrl: dto.logoUrl } : {})
      }
    })
  }
}
