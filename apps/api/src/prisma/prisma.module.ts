import { Global, Injectable, Module, OnModuleDestroy } from "@nestjs/common"

import { prisma } from "./client"

export const PRISMA_CLIENT = Symbol("PRISMA_CLIENT")

@Injectable()
export class PrismaLifecycle implements OnModuleDestroy {
  async onModuleDestroy() {
    await prisma.$disconnect()
  }
}

@Global()
@Module({
  providers: [
    PrismaLifecycle,
    {
      provide: PRISMA_CLIENT,
      useValue: prisma
    }
  ],
  exports: [PRISMA_CLIENT]
})
export class PrismaModule {}
