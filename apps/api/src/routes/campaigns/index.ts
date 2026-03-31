import type { FastifyInstance, FastifyPluginAsync, FastifyRequest, FastifyReply } from 'fastify'
import { z } from 'zod'
import { authenticate } from '../../middleware/authenticate.js'

const createCampaignSchema = z.object({
  name: z.string().min(1).max(100),
  gameId: z.string(),
})

const updateCampaignSchema = z.object({
  canvas: z.object({
    merchantId: z.string(),
    name: z.string(),
    gameId: z.string(),
    gameConfig: z.object({
      visuals: z.record(z.unknown()),
      behavior: z.record(z.unknown()),
    }),
    steps: z.array(z.object({
      id: z.string(),
      type: z.enum(['pre-game', 'game', 'post-game']),
      order: z.number(),
      elements: z.array(z.record(z.unknown())),
    })),
    behavior: z.object({
      rewardPool: z.array(z.object({
        id: z.string(),
        label: z.string(),
        value: z.union([z.number(), z.string()]),
        type: z.string(),
        probability: z.number(),
        remaining: z.number(),
        totalAllocated: z.number(),
      })),
      totalPlays: z.number(),
      playsPerUser: z.number(),
      startAt: z.string(),
      endAt: z.string(),
    }),
    status: z.enum(['draft', 'published', 'ended', 'paused']),
  }),
})

interface UserPayload {
  id: string
  email: string
  name: string
}

const campaignRoutes: FastifyPluginAsync = async (app: FastifyInstance) => {
  const prisma = app.prisma

  app.addHook('preHandler', authenticate)

  app.post('/', async (request: FastifyRequest, reply: FastifyReply) => {
    const body = createCampaignSchema.parse(request.body)
    const user = request.user as UserPayload

    const campaign = await prisma.campaign.create({
      data: {
        merchantId: user.id,
        name: body.name,
        gameId: body.gameId,
        canvas: {
          merchantId: user.id,
          name: body.name,
          gameId: body.gameId,
          gameConfig: { visuals: {}, behavior: {} },
          steps: [],
          behavior: {
            rewardPool: [],
            totalPlays: 100,
            playsPerUser: 1,
            startAt: new Date().toISOString(),
            endAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          },
          status: 'draft',
        },
      },
    })

    return reply.status(201).send({ id: campaign.id, campaign: campaign.canvas })
  })

  app.get('/', async (request: FastifyRequest, reply: FastifyReply) => {
    const user = request.user as UserPayload

    const campaigns = await prisma.campaign.findMany({
      where: { merchantId: user.id },
      orderBy: { createdAt: 'desc' },
    })

    return reply.send({ campaigns: campaigns.map(c => c.canvas) })
  })

  app.get('/:id', async (request: FastifyRequest, reply: FastifyReply) => {
    const user = request.user as UserPayload
    const { id } = request.params as { id: string }

    const campaign = await prisma.campaign.findFirst({
      where: { id, merchantId: user.id },
    })

    if (!campaign) {
      return reply.status(404).send({ message: 'Campaign not found' })
    }

    return reply.send({ campaign: campaign.canvas })
  })

  app.patch('/:id', async (request: FastifyRequest, reply: FastifyReply) => {
    const user = request.user as UserPayload
    const { id } = request.params as { id: string }
    const body = updateCampaignSchema.parse(request.body)

    const existing = await prisma.campaign.findFirst({
      where: { id, merchantId: user.id },
    })

    if (!existing) {
      return reply.status(404).send({ message: 'Campaign not found' })
    }

    const campaign = await prisma.campaign.update({
      where: { id },
      data: { canvas: body.canvas as any },
    })

    return reply.send({ campaign: campaign.canvas })
  })

  app.post('/:id/publish', async (request: FastifyRequest, reply: FastifyReply) => {
    const user = request.user as UserPayload
    const { id } = request.params as { id: string }

    const existing = await prisma.campaign.findFirst({
      where: { id, merchantId: user.id },
    })

    if (!existing) {
      return reply.status(404).send({ message: 'Campaign not found' })
    }

    const canvas = existing.canvas as {
      steps?: Array<{ type: string; elements?: Array<{ type: string }> }>
      behavior?: {
        rewardPool?: Array<{ label: string; remaining: number; probability: number }>
        totalPlays?: number
        playsPerUser?: number
        startAt?: string
        endAt?: string
      }
    }

    const errors: string[] = []

    if (!canvas.behavior?.rewardPool || canvas.behavior.rewardPool.length === 0) {
      errors.push('Reward pool is required')
    } else {
      const totalProbability = canvas.behavior.rewardPool.reduce((sum, r) => sum + (r.probability ?? 0), 0)
      if (totalProbability > 1) {
        errors.push('Total reward probability exceeds 1.0')
      }
    }

    const hasGameSlot = canvas.steps?.some(
      step => step.type === 'game' && step.elements?.some(el => el.type === 'game-slot')
    )
    if (!hasGameSlot) {
      errors.push('Campaign must have a game slot')
    }

    if (!canvas.behavior?.totalPlays || canvas.behavior.totalPlays < 1) {
      errors.push('Total plays must be at least 1')
    }

    if (!canvas.behavior?.playsPerUser || canvas.behavior.playsPerUser < 1) {
      errors.push('Plays per user must be at least 1')
    }

    if (errors.length > 0) {
      return reply.status(400).send({ message: errors.join('; ') })
    }

    const campaign = await prisma.campaign.update({
      where: { id },
      data: {
        status: 'published',
        publishedAt: new Date(),
      },
    })

    return reply.send({ 
      campaign: campaign.canvas,
      embedUrl: `/c/${id}?uid=:uid`,
    })
  })

  app.post('/:id/unpublish', async (request: FastifyRequest, reply: FastifyReply) => {
    const user = request.user as UserPayload
    const { id } = request.params as { id: string }

    const existing = await prisma.campaign.findFirst({
      where: { id, merchantId: user.id },
    })

    if (!existing) {
      return reply.status(404).send({ message: 'Campaign not found' })
    }

    const campaign = await prisma.campaign.update({
      where: { id },
      data: {
        status: 'paused',
      },
    })

    return reply.send({ campaign: campaign.canvas })
  })
}

export default campaignRoutes
