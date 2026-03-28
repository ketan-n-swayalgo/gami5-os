import type { FastifyInstance, FastifyPluginAsync } from 'fastify'
import { z } from 'zod'
import { ZodTypeProvider } from 'fastify-type-provider-zod'
import { authenticate } from '../../middleware/authenticate.js'

const campaignRoutes: FastifyPluginAsync = async (app: FastifyInstance) => {
  const prisma = app.prisma

  app.addHook('preHandler', authenticate)

  const createCampaignSchema = z.object({
    name: z.string().min(1).max(100),
    gameId: z.string(),
  })

  const updateCampaignSchema = z.object({
    canvas: z.object({
      id: z.string().optional(),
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

  app.post('/', async (request, reply) => {
    const body = (request.server as unknown as { schema: { parse: (s: unknown, o: { body: unknown }) => unknown } }).schema.parse(createCampaignSchema, { body: request.body })
    const user = request.user as { id: string }

    const campaign = await prisma.campaign.create({
      data: {
        merchantId: user.id,
        name: body.name,
        gameId: body.gameId,
        canvas: {
          id: '',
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

  app.get('/', async (request, reply) => {
    const user = request.user as { id: string }

    const campaigns = await prisma.campaign.findMany({
      where: { merchantId: user.id },
      orderBy: { createdAt: 'desc' },
    })

    return reply.send({ campaigns: campaigns.map(c => c.canvas) })
  })

  app.get('/:id', async (request, reply) => {
    const user = request.user as { id: string }
    const { id } = request.params as { id: string }

    const campaign = await prisma.campaign.findFirst({
      where: { id, merchantId: user.id },
    })

    if (!campaign) {
      return reply.status(404).send({ message: 'Campaign not found' })
    }

    return reply.send({ campaign: campaign.canvas })
  })

  app.patch('/:id', async (request, reply) => {
    const user = request.user as { id: string }
    const { id } = request.params as { id: string }
    const body = (request.server as unknown as { schema: { parse: (s: unknown, o: { body: unknown }) => unknown } }).schema.parse(updateCampaignSchema, { body: request.body })

    const existing = await prisma.campaign.findFirst({
      where: { id, merchantId: user.id },
    })

    if (!existing) {
      return reply.status(404).send({ message: 'Campaign not found' })
    }

    const campaign = await prisma.campaign.update({
      where: { id },
      data: { canvas: body.canvas },
    })

    return reply.send({ campaign: campaign.canvas })
  })

  app.post('/:id/publish', async (request, reply) => {
    const user = request.user as { id: string }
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
        status: 'published',
        publishedAt: new Date(),
      },
    })

    return reply.send({ campaign: campaign.canvas })
  })
}

export default campaignRoutes
