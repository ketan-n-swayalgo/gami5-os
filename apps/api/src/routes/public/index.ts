import type { FastifyInstance, FastifyPluginAsync, FastifyRequest, FastifyReply } from 'fastify'

const publicCampaignRoutes: FastifyPluginAsync = async (app: FastifyInstance) => {
  const prisma = app.prisma

  app.get('/:id/config', async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string }

    const campaign = await prisma.campaign.findUnique({
      where: { id },
    })

    if (!campaign) {
      return reply.status(404).send({ message: 'Campaign not found' })
    }

    if (campaign.status !== 'published') {
      return reply.status(401).send({ message: 'Campaign is not active' })
    }

    return reply.send({ campaign: campaign.canvas })
  })
}

export default publicCampaignRoutes
