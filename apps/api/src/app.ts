import Fastify from 'fastify'
import cors from '@fastify/cors'
import helmet from '@fastify/helmet'
import jwt from '@fastify/jwt'
import rateLimit from '@fastify/rate-limit'
import swagger from '@fastify/swagger'
import swaggerUi from '@fastify/swagger-ui'
import { serializerCompiler, validatorCompiler, ZodTypeProvider } from 'fastify-type-provider-zod'
import { prismaPlugin } from './plugins/prisma.js'
import authRoutes from './routes/auth/index.js'
import campaignRoutes from './routes/campaigns/index.js'
import sessionRoutes from './routes/sessions/index.js'
import gameRoutes from './routes/games/index.js'

export function buildApp() {
  const app = Fastify({
    logger: {
      transport: {
        target: 'pino-pretty',
        options: {
          translateTime: 'HH:MM:ss Z',
          ignore: 'pid,hostname',
        },
      },
    },
  }).withTypeProvider<ZodTypeProvider>()

  app.setSerializerCompiler(serializerCompiler)
  app.setValidatorCompiler(validatorCompiler)

  app.register(helmet)
  app.register(cors, {
    origin: process.env.CORS_ORIGIN?.split(',') ?? ['http://localhost:5173'],
    credentials: true,
  })
  app.register(rateLimit, {
    max: 100,
    timeWindow: '1 minute',
  })
  app.register(jwt, {
    secret: process.env.JWT_SECRET ?? 'default-secret-change-me',
  })
  app.register(swagger, {
    openapi: {
      info: {
        title: 'GamifyOS API',
        version: '1.0.0',
      },
    },
  })
  app.register(swaggerUi, { routePrefix: '/docs' })

  app.register(prismaPlugin)
  app.register(authRoutes, { prefix: '/api/auth' })
  app.register(campaignRoutes, { prefix: '/api/campaigns' })
  app.register(sessionRoutes, { prefix: '/api/campaigns' })
  app.register(gameRoutes, { prefix: '/api/games' })

  app.get('/health', async () => ({ status: 'ok' }))

  return app
}
