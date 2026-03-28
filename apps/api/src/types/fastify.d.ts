import type { FastifyInstance, FastifyPluginAsync } from 'fastify'
import { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { authenticate } from '../../middleware/authenticate.js'

export const fastifyTypeProvider = {
  Provider: ZodTypeProvider,
}
