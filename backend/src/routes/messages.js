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
          recipient_email: { type: 'string' },
          sender_email: { type: 'string' },
          status: { type: 'string', enum: ['sent', 'delivered', 'read', 'failed'] },
          is_read: { type: 'boolean' },
          page: { type: 'integer', minimum: 1, default: 1 },
          limit: { type: 'integer', minimum: 1, maximum: 200, default: 50 },
        },
      },
    },
    handler: async (request, reply) => {
      const { recipient_id, recipient_email, sender_email, status, is_read, page = 1, limit = 50 } = request.query;

      const where = {};
      
      // Allow filtering by recipient_email or recipient_id
      if (recipient_email) {
        where.recipient_email = recipient_email;
      }
      if (recipient_id) {
        where.recipient_id = recipient_id;
      }
      if (sender_email) {
        where.sender_email = sender_email;
      }
      if (status) {
        where.status = status;
      }
      if (is_read !== undefined) {
        where.is_read = is_read === 'true' || is_read === true;
      }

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
        required: ['recipient_email', 'content'],
        properties: {
          recipient_email: { type: 'string', format: 'email' },
          recipient_name: { type: 'string' },
          subject: { type: 'string' },
          content: { type: 'string' },
          sender_name: { type: 'string' },
          sender_type: { type: 'string' },
          recipient_type: { type: 'string' },
          message_type: { type: 'string' },
          priority: { type: 'string' },
          related_entity_type: { type: 'string' },
          related_entity_id: { type: 'string' },
          attachments: { type: 'array' },
          metadata: { type: 'object' },
        },
      },
    },
    handler: async (request, reply) => {
      const {
        recipient_email,
        recipient_name,
        subject,
        content,
        sender_name,
        sender_type,
        recipient_type,
        message_type,
        priority,
        related_entity_type,
        related_entity_id,
        attachments,
        metadata,
      } = request.body;

      const message = await fastify.prisma.message.create({
        data: {
          recipient_email,
          recipient_name,
          sender_email: request.user.email,
          sender_name,
          subject,
          content,
          sender_type,
          recipient_type,
          message_type,
          priority,
          related_entity_type,
          related_entity_id,
          attachments,
          metadata,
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
