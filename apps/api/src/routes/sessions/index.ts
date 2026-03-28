import type { FastifyInstance, FastifyPluginAsync } from 'fastify'
import { z } from 'zod'
import { nanoid } from 'nanoid'
import { SignJWT } from 'jose'

const sessionRoutes: FastifyPluginAsync = async (app: FastifyInstance) => {
  const prisma = app.prisma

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

  app.post('/:campaignId/sessions/start', async (request, reply) => {
    const { campaignId } = request.params as { campaignId: string }
    const body = (request.server as unknown as { schema: { parse: (s: unknown, o: { body: unknown }) => unknown } }).schema.parse(startSessionSchema, { body: request.body })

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
      .sign(new TextEncoder().encode(process.env.JWT_SECRET))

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

  app.post('/:campaignId/sessions/settle', async (request, reply) => {
    const { campaignId } = request.params as { campaignId: string }
    const body = (request.server as unknown as { schema: { parse: (s: unknown, o: { body: unknown }) => unknown } }).schema.parse(settleSessionSchema, { body: request.body })

    const session = await prisma.playSession.findFirst({
      where: {
        campaignId,
        sessionToken: body.sessionToken,
        status: 'active',
      },
    })

    if (!session) {
      return reply.status(400).send({ message: 'Invalid or expired session' })
    }

    const canvas = session.campaign?.canvas ?? {}
    const behavior = (canvas as { behavior?: { rewardPool?: Array<{ id: string; label: string; value: string | number; type: string; probability: number; remaining: number }> } }).behavior
    const rewardPool = behavior?.rewardPool ?? []

    let win = false
    let selectedReward = rewardPool[rewardPool.length - 1]

    const roll = Math.random()
    let cumulative = 0

    for (const reward of rewardPool) {
      cumulative += reward.probability
      if (roll <= cumulative && reward.remaining > 0) {
        win = true
        selectedReward = reward
        break
      }
    }

    if (win && selectedReward) {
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
    }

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
