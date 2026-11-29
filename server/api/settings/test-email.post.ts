import { z } from 'zod'
import { emailSchema } from '#shared/schemas/common'
import { defineSafeEventHandler } from '../../utils/error-handler'
import { sendMail } from '../../utils/mailer'
import { requirePermission } from '../../utils/rbac'
import { sendSuccess } from '../../utils/response'
import { readValidatedBodyWithZod } from '../../utils/validation'

const testEmailSchema = z.object({
  to: emailSchema.optional(),
})

export default defineSafeEventHandler(async (event) => {
  const { session } = await requirePermission(event, 'settings:manage')
  const body = await readValidatedBodyWithZod(event, testEmailSchema)
  const recipient = body.to || session.email

  await sendMail({
    to: recipient,
    subject: 'Viper SMTP Test Email',
    html: '<p>Your Viper SMTP configuration is working correctly.</p>',
    text: 'Your Viper SMTP configuration is working correctly.',
  })

  return sendSuccess(event, { sentTo: recipient }, { message: `Test email sent to ${recipient}.` })
})
