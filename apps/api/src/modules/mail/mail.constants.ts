export const EMAIL_QUEUE = "email"

export interface EmailJobData {
  to: string
  subject: string
  text: string
  html?: string
}
