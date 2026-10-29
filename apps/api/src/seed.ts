import "dotenv/config"

import { randomUUID } from "node:crypto"
import { hashPassword } from "better-auth/crypto"

import type { GuideType, Role } from "./generated/prisma/client"
import { prisma } from "./prisma/client"

const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "admin@serkap.local"
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "Admin123!"
const ADMIN_NAME = process.env.ADMIN_NAME ?? "Administrator Serkap"

const DEMO_EMAIL = process.env.SEED_DEMO_USER_EMAIL
const DEMO_PASSWORD = process.env.SEED_DEMO_USER_PASSWORD
const DEMO_NAME = process.env.SEED_DEMO_USER_NAME ?? "Penulis Demo"

async function ensureUser(input: {
  email: string
  password: string
  name: string
  role: Role
}) {
  const existing = await prisma.user.findUnique({
    where: { email: input.email },
    include: { accounts: true }
  })

  const user =
    existing ??
    (await prisma.user.create({
      data: {
        id: randomUUID(),
        email: input.email,
        name: input.name,
        emailVerified: true,
        role: input.role
      }
    }))

  if (existing) {
    await prisma.user.update({
      where: { id: existing.id },
      data: {
        name: input.name,
        role: input.role,
        emailVerified: true
      }
    })
  }

  const credentialAccount = await prisma.account.findFirst({
    where: {
      userId: user.id,
      providerId: "credential"
    }
  })

  const passwordHash = await hashPassword(input.password)

  if (credentialAccount) {
    await prisma.account.update({
      where: { id: credentialAccount.id },
      data: { password: passwordHash }
    })
  } else {
    await prisma.account.create({
      data: {
        id: randomUUID(),
        accountId: user.id,
        providerId: "credential",
        userId: user.id,
        password: passwordHash
      }
    })
  }

  return user
}

const guides: Array<{ type: GuideType; content: string }> = [
  {
    type: "GENERAL",
    content: [
      "# Panduan Umum Pengiriman Naskah",
      "",
      "1. Login menggunakan akun yang diberikan admin.",
      "2. Unggah naskah dalam format PDF atau DOCX.",
      "3. Lengkapi metadata dan kirim naskah.",
      "4. Pantau status naskah dari dashboard."
    ].join("\n")
  },
  {
    type: "SASTRA",
    content: [
      "# Panduan Naskah Sastra",
      "",
      "Naskah sastra meliputi novel, cerpen, roman, dan antologi.",
      "Sertakan genre, jumlah halaman, serta bahasa naskah.",
      "Pastikan naskah menggunakan format file PDF atau DOCX."
    ].join("\n")
  },
  {
    type: "PUISI",
    content: [
      "# Panduan Naskah Puisi",
      "",
      "Naskah puisi dapat berupa kumpulan puisi.",
      "Sertakan tema, jumlah bait, dan jumlah kata bila tersedia.",
      "Pastikan naskah menggunakan format file PDF atau DOCX."
    ].join("\n")
  }
]

async function main() {
  const admin = await ensureUser({
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
    name: ADMIN_NAME,
    role: "ADMIN"
  })

  if (DEMO_EMAIL && DEMO_PASSWORD) {
    await ensureUser({
      email: DEMO_EMAIL,
      password: DEMO_PASSWORD,
      name: DEMO_NAME,
      role: "USER"
    })
  }

  await prisma.publisherProfile.upsert({
    where: { id: "singleton" },
    create: {
      id: "singleton",
      name: "Penerbit Serkap",
      about:
        "Serkap adalah penerbit independen yang berfokus pada karya sastra dan puisi.",
      vision:
        "Menjadi rumah bagi penulis yang ingin menerbitkan karya sastra bermutu.",
      mission:
        "Mendampingi penulis melalui proses editorial yang terbuka dan terukur.",
      contactEmail: "halo@serkap.local",
      contactPhone: "08123456789",
      address: "Indonesia"
    },
    update: {}
  })

  for (const guide of guides) {
    const existing = await prisma.uploadGuide.findFirst({
      where: { type: guide.type },
      orderBy: { createdAt: "asc" }
    })

    if (existing) {
      await prisma.uploadGuide.update({
        where: { id: existing.id },
        data: {
          content: guide.content,
          updatedById: admin.id
        }
      })
    } else {
      await prisma.uploadGuide.create({
        data: {
          type: guide.type,
          content: guide.content,
          updatedById: admin.id
        }
      })
    }
  }

  console.log("Seed completed")
  console.log(`Admin: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`)

  if (DEMO_EMAIL && DEMO_PASSWORD) {
    console.log(`Demo user: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`)
  }
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
