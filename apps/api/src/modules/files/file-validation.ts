import { BadRequestException } from "@nestjs/common"

const SIGNATURES: Record<string, (buffer: Buffer) => boolean> = {
  "application/pdf": (buffer) => buffer.subarray(0, 5).toString() === "%PDF-",
  "application/msword": (buffer) =>
    buffer.subarray(0, 8).equals(
      Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])
    ),
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": (
    buffer
  ) => {
    const header = buffer.subarray(0, 4)
    return (
      header.equals(Buffer.from([0x50, 0x4b, 0x03, 0x04])) ||
      header.equals(Buffer.from([0x50, 0x4b, 0x05, 0x06])) ||
      header.equals(Buffer.from([0x50, 0x4b, 0x07, 0x08]))
    )
  },
  "image/jpeg": (buffer) =>
    buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])),
  "image/png": (buffer) =>
    buffer
      .subarray(0, 8)
      .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  "image/webp": (buffer) =>
    buffer.subarray(0, 4).toString() === "RIFF" &&
    buffer.subarray(8, 12).toString() === "WEBP"
}

export function assertFileSignature(file: Express.Multer.File) {
  if (!file.buffer || file.buffer.length < 8) {
    throw new BadRequestException("File is empty or invalid")
  }

  const validator = SIGNATURES[file.mimetype]

  if (!validator || !validator(file.buffer)) {
    throw new BadRequestException(
      "File content does not match its declared type"
    )
  }
}
