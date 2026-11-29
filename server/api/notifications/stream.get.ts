import { createEventStream, defineEventHandler } from 'h3'
import { NotificationService } from '../../services/notification'
import { requireAuth } from '../../utils/session'

export default defineEventHandler(async (event) => {
  const session = await requireAuth(event)
  const stream = createEventStream(event)

  const unsubscribe = NotificationService.subscribe(session.userId, (notification) => {
    stream.push(JSON.stringify(notification))
  })

  const heartbeat = setInterval(() => {
    stream.push(JSON.stringify({ type: 'ping', timestamp: Date.now() }))
  }, 30_000)

  stream.onClosed(async () => {
    clearInterval(heartbeat)
    unsubscribe()
    await stream.close()
  })

  return stream.send()
})
