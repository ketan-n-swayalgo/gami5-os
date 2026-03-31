import type { FastifyInstance, FastifyPluginAsync, FastifyRequest, FastifyReply } from 'fastify'
import { z } from 'zod'
import { nanoid } from 'nanoid'
import { SignJWT } from 'jose'
import { createHmac } from 'crypto'

function generateSignature(payload: object, secret: string): string {
  return createHmac('sha256', secret).update(JSON.stringify(payload)).digest('hex')
}

async function fireWebhook(
  webhookUrl: string | null,
  webhookSecret: string | null,
  payload: { event: string; campaignId: string; sessionId: string; uid: string; reward: unknown; timestamp: string }
) {
  if (!webhookUrl) return
  
  const signature = webhookSecret ? generateSignature(payload, webhookSecret) : ''
  
  try {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payload, signature }),
    })
  } catch (err) {
    console.error('Webhook failed:', err)
  }
}

const startSessionSchema = z.object({
  uid: z.string().min(1),
})

const settleSessionSchema = z.object({
  sessionToken: z.string(),
  score: z.number().optional(),
  events: z.array(z.object({
    type: z.string(),
    timestamp: z.number(),
    data: z.record(z.unknown()).optional(),
  })).optional(),
})

interface RewardTier {
  id: string
  label: string
  value: string | number
  type: string
  probability: number
  remaining: number
}

const sessionRoutes: FastifyPluginAsync = async (app: FastifyInstance) => {
  const prisma = app.prisma

  app.post('/:campaignId/sessions/start', async (request: FastifyRequest, reply: FastifyReply) => {
    const { campaignId } = request.params as { campaignId: string }
    const body = startSessionSchema.parse(request.body)

    const campaign = await prisma.campaign.findUnique({
      where: { id: campaignId },
    })

    if (!campaign || campaign.status !== 'published') {
      return reply.status(404).send({ message: 'Campaign not found or not published' })
    }

    const existingSession = await prisma.playSession.findFirst({
      where: {
        campaignId,
        uid: body.uid,
        status: 'settled',
      },
    })

    if (existingSession) {
      return reply.status(400).send({ message: 'Play limit reached for this user' })
    }

    const sessionToken = await new SignJWT({ campaignId, uid: body.uid })
      .setProtectedHeader({ alg: 'HS256' })
      .setExpirationTime('5m')
      .sign(new TextEncoder().encode(process.env.JWT_SECRET ?? 'secret'))

    const session = await prisma.playSession.create({
      data: {
        campaignId,
        uid: body.uid,
        sessionToken,
        status: 'active',
      },
    })

    return reply.send({
      sessionId: session.id,
      sessionToken: session.sessionToken,
    })
  })

  app.post('/:campaignId/sessions/settle', async (request: FastifyRequest, reply: FastifyReply) => {
    const { campaignId } = request.params as { campaignId: string }
    const body = settleSessionSchema.parse(request.body)

    const session = await prisma.playSession.findFirst({
      where: {
        campaignId,
        sessionToken: body.sessionToken,
        status: 'active',
      },
      include: { campaign: true },
    })

    if (!session) {
      return reply.status(400).send({ message: 'Invalid or expired session' })
    }

    const canvas = session.campaign.canvas as { behavior?: { rewardPool?: RewardTier[] } }
    const rewardPool = canvas.behavior?.rewardPool ? [...canvas.behavior.rewardPool] : []

    let win = false
    let selectedReward: RewardTier | undefined
    let selectedRewardIndex = -1

    const roll = Math.random()
    let cumulative = 0

    for (let i = 0; i < rewardPool.length; i++) {
      const reward = rewardPool[i]!
      cumulative += reward.probability
      if (roll <= cumulative && reward.remaining > 0) {
        win = true
        selectedReward = reward
        selectedRewardIndex = i
        break
      }
    }

    if (win && selectedReward && selectedRewardIndex >= 0) {
      await prisma.playTransaction.create({
        data: {
          campaignId,
          sessionId: session.id,
          uid: session.uid,
          win: true,
          rewardTierId: selectedReward.id,
          rewardValue: selectedReward.value,
          rewardType: selectedReward.type,
        },
      })

      const updatedReward = rewardPool[selectedRewardIndex]!
      updatedReward.remaining -= 1
    }

    const updatedCanvas = {
      ...canvas,
      behavior: {
        ...canvas.behavior,
        rewardPool,
      },
    }

    await prisma.campaign.update({
      where: { id: campaignId },
      data: {
        canvas: updatedCanvas as any,
      },
    })

    await prisma.playSession.update({
      where: { id: session.id },
      data: {
        status: 'settled',
        settledAt: new Date(),
        outcome: {
          win,
          rewardTierId: selectedReward?.id ?? '',
          rewardLabel: selectedReward?.label ?? 'No Reward',
          rewardValue: selectedReward?.value ?? '',
          rewardType: selectedReward?.type ?? 'none',
          transactionId: nanoid(),
        },
      },
    })

    const merchant = await prisma.merchant.findUnique({
      where: { id: session.campaign.merchantId },
    })

    const webhookPayload = {
      event: win ? 'reward.won' : 'reward.lost',
      campaignId,
      sessionId: session.id,
      uid: session.uid,
      reward: selectedReward ? {
        tierId: selectedReward.id,
        label: selectedReward.label,
        value: selectedReward.value,
        type: selectedReward.type,
      } : null,
      timestamp: new Date().toISOString(),
    }

    if (merchant) {
      fireWebhook(
        merchant.webhookUrl,
        merchant.webhookSecret,
        webhookPayload
      )
    }

    return reply.send({
      outcome: {
        win,
        rewardTierId: selectedReward?.id ?? '',
        rewardLabel: selectedReward?.label ?? 'No Reward',
        rewardValue: selectedReward?.value ?? '',
        rewardType: selectedReward?.type ?? 'none',
        transactionId: nanoid(),
      },
    })
  })
}

export default sessionRoutes
