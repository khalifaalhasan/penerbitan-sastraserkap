import { randomUUID } from "node:crypto"
import { extname } from "node:path"

import {
  CreateBucketCommand,
  DeleteObjectCommand,
  HeadBucketCommand,
  PutBucketPolicyCommand,
  PutObjectCommand,
  S3Client
} from "@aws-sdk/client-s3"
import { Injectable, Logger, OnModuleInit } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"

@Injectable()
export class S3Service implements OnModuleInit {
  private readonly logger = new Logger(S3Service.name)
  private readonly client: S3Client
  private readonly bucket: string
  private readonly publicUrl: string | null
  private readonly endpoint: string

  constructor(private readonly config: ConfigService) {
    const endpoint = this.config.get<string>("S3_ENDPOINT")
    const region = this.config.get<string>("S3_REGION") ?? "us-east-1"
    const accessKeyId = this.config.get<string>("S3_ACCESS_KEY")
    const secretAccessKey = this.config.get<string>("S3_SECRET_KEY")
    const bucket = this.config.get<string>("S3_BUCKET")

    if (!endpoint || !accessKeyId || !secretAccessKey || !bucket) {
      throw new Error(
        "S3_ENDPOINT, S3_ACCESS_KEY, S3_SECRET_KEY, and S3_BUCKET are required"
      )
    }

    this.endpoint = endpoint
    this.bucket = bucket
    this.publicUrl = this.config.get<string>("S3_PUBLIC_URL") ?? null
    this.client = new S3Client({
      endpoint,
      region,
      forcePathStyle:
        this.config.get<string>("S3_FORCE_PATH_STYLE") !== "false",
      credentials: {
        accessKeyId,
        secretAccessKey
      }
    })
  }

  async onModuleInit() {
    try {
      await this.ensureBucket()
    } catch (error) {
      this.logger.warn(
        `Could not prepare bucket "${this.bucket}". Uploads may fail: ${
          error instanceof Error ? error.message : String(error)
        }`
      )
    }
  }

  async ensureBucket() {
    try {
      await this.client.send(new HeadBucketCommand({ Bucket: this.bucket }))
    } catch {
      await this.client.send(new CreateBucketCommand({ Bucket: this.bucket }))
    }

    await this.client.send(
      new PutBucketPolicyCommand({
        Bucket: this.bucket,
        Policy: JSON.stringify({
          Version: "2012-10-17",
          Statement: [
            {
              Effect: "Allow",
              Principal: { AWS: ["*"] },
              Action: ["s3:GetObject"],
              Resource: [`arn:aws:s3:::${this.bucket}/*`]
            }
          ]
        })
      })
    )
  }

  async upload(
    file: Express.Multer.File,
    userId: string
  ): Promise<{ url: string; fileName: string; key: string }> {
    const extension = extname(file.originalname).toLowerCase()
    const key = `submissions/${userId}/${randomUUID()}${extension}`

    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
        ContentLength: file.size
      })
    )

    return {
      url: this.buildPublicUrl(key),
      fileName: file.originalname,
      key
    }
  }

  async check() {
    await this.client.send(new HeadBucketCommand({ Bucket: this.bucket }))
  }

  async delete(key: string) {
    await this.client.send(
      new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: key
      })
    )
  }

  private buildPublicUrl(key: string) {
    const base = this.publicUrl ?? `${this.endpoint}/${this.bucket}`
    return `${base.replace(/\/$/, "")}/${key}`
  }
}
