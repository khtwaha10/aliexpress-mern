import Bull from 'bull'
import { sendEmail } from '../utils/email.js'
import { logger }    from '../utils/logger.js'

export const emailQueue = new Bull('email', process.env.REDIS_URL)

emailQueue.process(async (job) => {
  const { to, subject, html } = job.data
  await sendEmail({ to, subject, html })
  logger.info(`Email sent to ${to}: ${subject}`)
})

emailQueue.on('failed', (job, err) => {
  logger.error(`Email job ${job.id} failed: ${err.message}`)
})

export const queueEmail = (data) =>
  emailQueue.add(data, { attempts: 3, backoff: { type: 'exponential', delay: 5000 } })
