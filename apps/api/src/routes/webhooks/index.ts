import type { FastifyInstance, FastifyPluginAsync, FastifyRequest, FastifyReply } from 'fastify'
import { z } from 'zod'
import { createHmac } from 'crypto'

const updateWebhookSchema = z.object({
  webhookUrl: z.string().url().nullable(),
  webhookSecret: z.string().min(16).nullable(),
})

interface UserPayload {
  id: string
  email: string
  name: string
}

interface WebhookPayload {
  event: 'reward.won' | 'reward.lost' | 'play.completed'
  campaignId: string
  sessionId: string
  uid: string
  reward: {
    tierId: string
    label: string
    value: number | string
    type: string
  } | null
  timestamp: string
  signature: string
}

export function generateWebhookSignature(payload: object, secret: string): string {
  return createHmac('sha256', secret)
    .update(JSON.stringify(payload))
    .digest('hex')
}

const webhookRoutes: FastifyPluginAsync = async (app: FastifyInstance) => {
  const prisma = app.prisma

  app.get('/me/webhook', async (request: FastifyRequest, reply: FastifyReply) => {
    const user = request.user as UserPayload

    const merchant = await prisma.merchant.findUnique({
      where: { id: user.id },
    })

    if (!merchant) {
      return reply.status(404).send({ message: 'Merchant not found' })
    }

    return reply.send({
      webhookUrl: (merchant as { webhookUrl?: string | null }).webhookUrl || null,
      hasSecret: Boolean((merchant as { webhookSecret?: string }).webhookSecret),
    })
  })

  app.patch('/me/webhook', async (request: FastifyRequest, reply: FastifyReply) => {
    const user = request.user as UserPayload
    const body = updateWebhookSchema.parse(request.body)

    const merchant = await prisma.merchant.update({
      where: { id: user.id },
      data: {
        webhookUrl: body.webhookUrl,
        webhookSecret: body.webhookSecret,
      },
    })

    return reply.send({
      webhookUrl: (merchant as { webhookUrl?: string | null }).webhookUrl || null,
      hasSecret: Boolean((merchant as { webhookSecret?: string }).webhookSecret),
    })
  })

  app.post('/test-webhook', async (request: FastifyRequest, reply: FastifyReply) => {
    const user = request.user as UserPayload

    const merchant = await prisma.merchant.findUnique({
      where: { id: user.id },
    })

    if (!merchant) {
      return reply.status(404).send({ message: 'Merchant not found' })
    }

    const webhookUrl = (merchant as { webhookUrl?: string | null }).webhookUrl
    const webhookSecret = (merchant as { webhookSecret?: string }).webhookSecret

    if (!webhookUrl) {
      return reply.status(400).send({ message: 'Webhook URL not configured' })
    }

    const payload: Omit<WebhookPayload, 'signature'> = {
      event: 'play.completed',
      campaignId: 'test-campaign',
      sessionId: 'test-session',
      uid: 'test-user',
      reward: null,
      timestamp: new Date().toISOString(),
    }

    const signature = webhookSecret ? generateWebhookSignature(payload, webhookSecret) : ''
    const fullPayload = { ...payload, signature }

    try {
      const res = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fullPayload),
      })

      if (!res.ok) {
        return reply.status(502).send({ message: 'Webhook endpoint returned error', status: res.status })
      }

      return reply.send({ message: 'Webhook test successful' })
    } catch (err) {
      return reply.status(502).send({ message: 'Failed to reach webhook endpoint' })
    }
  })
}

export default webhookRoutes
