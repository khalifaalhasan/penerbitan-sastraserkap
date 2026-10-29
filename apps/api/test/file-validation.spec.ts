import { BadRequestException } from "@nestjs/common"

import { assertFileSignature } from "../src/modules/files/file-validation"

function file(mimetype: string, buffer: Buffer): Express.Multer.File {
  return { mimetype, buffer } as Express.Multer.File
}

describe("file signature validation", () => {
  it("accepts a real PDF signature", () => {
    expect(() =>
      assertFileSignature(file("application/pdf", Buffer.from("%PDF-1.7\n")))
    ).not.toThrow()
  })

  it("accepts DOC, DOCX, JPEG, PNG, and WEBP signatures", () => {
    expect(() =>
      assertFileSignature(
        file(
          "application/msword",
          Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])
        )
      )
    ).not.toThrow()

    expect(() =>
      assertFileSignature(
        file(
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          Buffer.from([0x50, 0x4b, 0x03, 0x04, 0x00, 0x00, 0x00, 0x00])
        )
      )
    ).not.toThrow()

    expect(() =>
      assertFileSignature(
        file("image/jpeg", Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0]))
      )
    ).not.toThrow()

    expect(() =>
      assertFileSignature(
        file(
          "image/png",
          Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
        )
      )
    ).not.toThrow()

    expect(() =>
      assertFileSignature(
        file(
          "image/webp",
          Buffer.from([
            0x52, 0x49, 0x46, 0x46, 0x00, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42,
            0x50
          ])
        )
      )
    ).not.toThrow()
  })

  it("rejects content that does not match the declared type", () => {
    expect(() =>
      assertFileSignature(file("image/png", Buffer.from("%PDF-1.7\n")))
    ).toThrow(BadRequestException)
  })

  it("rejects empty files and unknown MIME types", () => {
    expect(() =>
      assertFileSignature(file("application/pdf", Buffer.alloc(0)))
    ).toThrow(BadRequestException)

    expect(() =>
      assertFileSignature(file("text/plain", Buffer.from("hello world")))
    ).toThrow(BadRequestException)
  })
})
