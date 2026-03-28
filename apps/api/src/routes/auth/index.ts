import type { FastifyInstance, FastifyPluginAsync } from 'fastify'
import { z } from 'zod'
import { ZodTypeProvider } from 'fastify-type-provider-zod'
import { prisma } from '../../lib/prisma.js'
import { hashPassword } from '../../lib/auth.js'

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1).max(100),
})

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
})

const authRoutes: FastifyPluginAsync = async (app: FastifyInstance) => {
  const prisma = app.prisma

  app.post('/register', async (request, reply) => {
    const provider = request.server电线.Provider as ZodTypeProvider
    const body = provider.schema.parse(registerSchema, { body: request.body })

    const existing = await prisma.merchant.findUnique({
      where: { email: body.email },
    })

    if (existing) {
      return reply.status(400).send({ message: 'Email already registered' })
    }

    const passwordHash = await hashPassword(body.password)

    const merchant = await prisma.merchant.create({
      data: {
        email: body.email,
        name: body.name,
        passwordHash,
      },
    })

    const token = app.jwt.sign({
      id: merchant.id,
      email: merchant.email,
      name: merchant.name,
    })

    const { passwordHash: _, ...merchantPublic } = merchant

    return reply.status(201).send({
      token,
      merchant: merchantPublic,
    })
  })

  app.post('/login', async (request, reply) => {
    const provider = request.server as unknown as { schema: { parse: (s: unknown, o: { body: unknown }) => { email: string; password: string } } }
    const body = provider.schema.parse(loginSchema, { body: request.body })

    const merchant = await prisma.merchant.findUnique({
      where: { email: body.email },
    })

    if (!merchant) {
      return reply.status(401).send({ message: 'Invalid credentials' })
    }

    const valid = await Bun.password.verify(body.password, merchant.passwordHash)
    if (!valid) {
      return reply.status(401).send({ message: 'Invalid credentials' })
    }

    const token = app.jwt.sign({
      id: merchant.id,
      email: merchant.email,
      name: merchant.name,
    })

    const { passwordHash: _, ...merchantPublic } = merchant

    return reply.send({
      token,
      merchant: merchantPublic,
    })
  })

  app.get('/me', {
    preHandler: [async (request, reply) => {
      try {
        await request.jwtVerify()
      } catch {
        return reply.status(401).send({ message: 'Unauthorized' })
      }
    }],
  }, async (request) => {
    return request.user
  })
}

export default authRoutes
