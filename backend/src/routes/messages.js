export default async function messageRoutes(fastify, options) {
  // Get all messages
  fastify.get('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get all messages with optional filters',
      tags: ['Messages'],
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          recipient_id: { type: 'string' },
          status: { type: 'string', enum: ['sent', 'delivered', 'read', 'failed'] },
          page: { type: 'integer', minimum: 1, default: 1 },
          limit: { type: 'integer', minimum: 1, maximum: 200, default: 50 },
        },
      },
    },
    handler: async (request, reply) => {
      const { recipient_id, status, page = 1, limit = 50 } = request.query;

      const where = {
        created_by_user: request.user.email,
        ...(recipient_id && { recipient_id }),
        ...(status && { status }),
      };

      const [messages, total] = await Promise.all([
        fastify.prisma.message.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          orderBy: { created_at: 'desc' },
        }),
        fastify.prisma.message.count({ where }),
      ]);

      return {
        data: messages,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    },
  });

  // Get message by ID
  fastify.get('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get message by ID',
      tags: ['Messages'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        required: ['id'],
        properties: {
          id: { type: 'string' },
        },
      },
    },
    handler: async (request, reply) => {
      const { id } = request.params;

      const message = await fastify.prisma.message.findUnique({
        where: { id },
      });

      if (!message) {
        return reply.code(404).send({ error: 'Message not found' });
      }

      if (message.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      return message;
    },
  });

  // Create message
  fastify.post('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Create a new message',
      tags: ['Messages'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['recipient_id', 'subject', 'body'],
        properties: {
          recipient_id: { type: 'string' },
          subject: { type: 'string' },
          body: { type: 'string' },
          status: { type: 'string', default: 'sent' },
          attachments: { type: 'array' },
          custom_fields: { type: 'object' },
        },
      },
    },
    handler: async (request, reply) => {
      const data = request.body;

      const message = await fastify.prisma.message.create({
        data: {
          ...data,
          created_by_user: request.user.email,
          created_by_id: request.user.id,
          created_by: request.user.email,
        },
      });

      return reply.code(201).send(message);
    },
  });

  // Update message
  fastify.patch('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Update message by ID',
      tags: ['Messages'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        required: ['id'],
        properties: {
          id: { type: 'string' },
        },
      },
      body: {
        type: 'object',
        properties: {
          status: { type: 'string', enum: ['sent', 'delivered', 'read', 'failed'] },
          custom_fields: { type: 'object' },
        },
      },
    },
    handler: async (request, reply) => {
      const { id } = request.params;
      const data = request.body;

      const existing = await fastify.prisma.message.findUnique({
        where: { id },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Message not found' });
      }

      if (existing.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      const message = await fastify.prisma.message.update({
        where: { id },
        data,
      });

      return message;
    },
  });

  // Delete message
  fastify.delete('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Delete message by ID',
      tags: ['Messages'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        required: ['id'],
        properties: {
          id: { type: 'string' },
        },
      },
    },
    handler: async (request, reply) => {
      const { id } = request.params;

      const existing = await fastify.prisma.message.findUnique({
        where: { id },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Message not found' });
      }

      if (existing.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      await fastify.prisma.message.delete({
        where: { id },
      });

      return { message: 'Message deleted successfully' };
    },
  });
}
