import {
  BadRequestException,
  Injectable,
  NotFoundException
} from "@nestjs/common"

import { prisma } from "../../prisma/client"
import {
  CreateUploadGuideDto,
  ListUploadGuidesQueryDto,
  UpdateUploadGuideDto
} from "./dto/upload-guide.dto"

@Injectable()
export class UploadGuidesService {
  async list(query: ListUploadGuidesQueryDto) {
    const guides = await prisma.uploadGuide.findMany({
      where: query.type ? { type: query.type } : undefined,
      orderBy: { updatedAt: "desc" }
    })

    return { data: guides }
  }

  async create(userId: string, dto: CreateUploadGuideDto) {
    return prisma.uploadGuide.create({
      data: {
        type: dto.type,
        content: dto.content,
        updatedById: userId
      }
    })
  }

  async update(id: string, userId: string, dto: UpdateUploadGuideDto) {
    if (Object.keys(dto).length === 0) {
      throw new BadRequestException("No fields to update")
    }

    const existing = await prisma.uploadGuide.findUnique({
      where: { id },
      select: { id: true }
    })

    if (!existing) {
      throw new NotFoundException("Upload guide not found")
    }

    return prisma.uploadGuide.update({
      where: { id },
      data: {
        ...(dto.type !== undefined ? { type: dto.type } : {}),
        ...(dto.content !== undefined ? { content: dto.content } : {}),
        updatedById: userId
      }
    })
  }

  async remove(id: string) {
    const existing = await prisma.uploadGuide.findUnique({
      where: { id },
      select: { id: true }
    })

    if (!existing) {
      throw new NotFoundException("Upload guide not found")
    }

    await prisma.uploadGuide.delete({ where: { id } })

    return { success: true }
  }
}
