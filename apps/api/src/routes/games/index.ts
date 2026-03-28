import type { FastifyInstance, FastifyPluginAsync } from 'fastify'

const gameRoutes: FastifyPluginAsync = async (app: FastifyInstance) => {
  app.get('/', async () => {
    return {
      games: [
        {
          id: 'spin-wheel',
          name: 'Spin Wheel',
          version: '1.0.0',
          thumbnail: '',
          description: 'Classic prize wheel with customizable slices',
          outcomeMode: 'chance',
          tags: ['popular', 'spin', 'luck'],
        },
      ],
    }
  })
}

export default gameRoutes
