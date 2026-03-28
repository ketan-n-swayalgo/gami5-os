import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import type { MerchantPublic } from '@gamifyos/types'

declare module 'fastify' {
  interface FastifyRequest {
    merchant?: MerchantPublic
  }
}

export async function authenticate(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    await request.jwtVerify()
  } catch (err) {
    reply.status(401).send({ message: 'Unauthorized' })
  }
}
