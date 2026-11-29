import nodemailer from 'nodemailer'
import type { Transporter } from 'nodemailer'

export interface MailOptions {
  to: string
  subject: string
  html: string
  text?: string
}

let cachedTransporter: Transporter | null = null

/**
 * Returns a singleton Nodemailer transporter configured from environment variables.
 */
export function getMailTransporter(): Transporter {
  if (cachedTransporter) {
    return cachedTransporter
  }

  cachedTransporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'localhost',
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth:
      process.env.SMTP_USER && process.env.SMTP_PASS
        ? {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          }
        : undefined,
  })

  return cachedTransporter
}

/**
 * Sends a transactional email using the configured SMTP transporter.
 */
export async function sendMail(options: MailOptions) {
  const transporter = getMailTransporter()
  const from = process.env.SMTP_FROM || 'Viper <noreply@example.com>'

  return transporter.sendMail({
    from,
    to: options.to,
    subject: options.subject,
    html: options.html,
    text: options.text,
  })
}
