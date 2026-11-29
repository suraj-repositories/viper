import { sendMail } from './mailer'

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function wrapEmailLayout(title: string, bodyHtml: string): string {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${title}</title>
</head>
<body style="margin:0;padding:24px;background:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#18181b;">
  <div style="max-width:520px;margin:0 auto;background:#ffffff;border:1px solid #e4e4e7;border-radius:10px;padding:32px;">
    <div style="font-size:16px;font-weight:600;margin-bottom:16px;">Viper</div>
    ${bodyHtml}
    <hr style="border:none;border-top:1px solid #e4e4e7;margin:24px 0;" />
    <p style="font-size:12px;color:#71717a;margin:0;">
      If you did not request this email, you can safely ignore it.
    </p>
  </div>
</body>
</html>`
}

export async function sendVerificationEmail(to: string, name: string, verifyUrl: string) {
  const safeName = escapeHtml(name)
  const safeUrl = escapeHtml(verifyUrl)
  const html = wrapEmailLayout(
    'Verify your email',
    `<h2 style="font-size:18px;margin:0 0 12px;">Verify your email address</h2>
     <p style="font-size:14px;line-height:1.6;color:#3f3f46;">Hi ${safeName}, welcome to Viper. Confirm your email address by clicking the button below.</p>
     <p style="margin:24px 0;">
       <a href="${safeUrl}" style="display:inline-block;padding:10px 18px;background:#18181b;color:#ffffff;text-decoration:none;border-radius:6px;font-size:14px;font-weight:500;">Verify Email</a>
     </p>`,
  )

  return sendMail({
    to,
    subject: 'Verify your Viper email address',
    html,
    text: `Hi ${name}, verify your email address: ${verifyUrl}`,
  })
}

export async function sendPasswordResetEmail(to: string, resetUrl: string) {
  const html = wrapEmailLayout(
    'Reset your password',
    `<h2 style="font-size:18px;margin:0 0 12px;">Reset your password</h2>
     <p style="font-size:14px;line-height:1.6;color:#3f3f46;">We received a request to reset your Viper password. This link expires in 1 hour.</p>
     <p style="margin:24px 0;">
       <a href="${resetUrl}" style="display:inline-block;padding:10px 18px;background:#18181b;color:#ffffff;text-decoration:none;border-radius:6px;font-size:14px;font-weight:500;">Reset Password</a>
     </p>`,
  )

  return sendMail({
    to,
    subject: 'Reset your Viper password',
    html,
    text: `Reset your Viper password: ${resetUrl}`,
  })
}

export async function sendSecurityAlertEmail(to: string, eventTitle: string, details: string) {
  const safeTitle = escapeHtml(eventTitle)
  const safeDetails = escapeHtml(details)
  const html = wrapEmailLayout(
    'Security Alert',
    `<h2 style="font-size:18px;margin:0 0 12px;">${safeTitle}</h2>
     <p style="font-size:14px;line-height:1.6;color:#3f3f46;">${safeDetails}</p>`,
  )

  return sendMail({
    to,
    subject: `Viper Security Alert: ${eventTitle}`,
    html,
    text: `${eventTitle}: ${details}`,
  })
}
