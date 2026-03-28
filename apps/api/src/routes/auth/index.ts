import type { FastifyInstance, FastifyPluginAsync, FastifyRequest, FastifyReply } from 'fastify'
import { z } from 'zod'
import { hashPassword, verifyPassword } from '../../lib/auth.js'

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1).max(100),
})

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
})

interface UserPayload {
  id: string
  email: string
  name: string
}

const authRoutes: FastifyPluginAsync = async (app: FastifyInstance) => {
  const prisma = app.prisma

  app.post('/register', async (request: FastifyRequest, reply: FastifyReply) => {
    const body = registerSchema.parse(request.body)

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

    return reply.status(201).send({
      token,
      merchant: {
        id: merchant.id,
        email: merchant.email,
        name: merchant.name,
        createdAt: merchant.createdAt.toISOString(),
        updatedAt: merchant.updatedAt.toISOString(),
      },
    })
  })

  app.post('/login', async (request: FastifyRequest, reply: FastifyReply) => {
    const body = loginSchema.parse(request.body)

    const merchant = await prisma.merchant.findUnique({
      where: { email: body.email },
    })

    if (!merchant) {
      return reply.status(401).send({ message: 'Invalid credentials' })
    }

    const valid = await verifyPassword(body.password, merchant.passwordHash)
    if (!valid) {
      return reply.status(401).send({ message: 'Invalid credentials' })
    }

    const token = app.jwt.sign({
      id: merchant.id,
      email: merchant.email,
      name: merchant.name,
    })

    return reply.send({
      token,
      merchant: {
        id: merchant.id,
        email: merchant.email,
        name: merchant.name,
        createdAt: merchant.createdAt.toISOString(),
        updatedAt: merchant.updatedAt.toISOString(),
      },
    })
  })

  app.get('/me', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      await request.jwtVerify()
      const user = request.user as UserPayload
      return reply.send(user)
    } catch {
      return reply.status(401).send({ message: 'Unauthorized' })
    }
  })
}

export default authRoutes
