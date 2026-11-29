import { defineSafeEventHandler } from '../utils/error-handler'
import { sendSuccess } from '../utils/response'

export default defineSafeEventHandler((event) => {
  return sendSuccess(event, {
    status: 'ok',
    timestamp: new Date().toISOString(),
  })
})
