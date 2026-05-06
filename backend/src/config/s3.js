import { S3Client, DeleteObjectCommand } from '@aws-sdk/client-s3'
import { Upload } from '@aws-sdk/lib-storage'
import { v4 as uuid } from 'uuid'

export const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId:     process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
})

export async function uploadToS3(file) {
  const key = `products/${uuid()}-${file.originalname}`
  const upload = new Upload({
    client: s3,
    params: {
      Bucket:      process.env.AWS_S3_BUCKET,
      Key:         key,
      Body:        file.buffer,
      ContentType: file.mimetype,
    },
  })
  await upload.done()
  return {
    url:       `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`,
    public_id: key,
    isPrimary: false,
  }
}

export async function deleteFromS3(publicId) {
  await s3.send(new DeleteObjectCommand({ Bucket: process.env.AWS_S3_BUCKET, Key: publicId }))
}
