export default async function businessRoutes(fastify, options) {
  // Get all business accounts
  fastify.get('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get all business accounts with optional filters',
      tags: ['Business'],
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          account_type: { type: 'string' },
          status: { type: 'string', enum: ['active', 'inactive'] },
          page: { type: 'integer', minimum: 1, default: 1 },
          limit: { type: 'integer', minimum: 1, maximum: 200, default: 50 },
        },
      },
    },
    handler: async (request, reply) => {
      const { account_type, status, page = 1, limit = 50 } = request.query;

      const where = {
        created_by_user: request.user.email,
        ...(account_type && { account_type }),
        ...(status && { status }),
      };

      const [accounts, total] = await Promise.all([
        fastify.prisma.businessAccount.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          orderBy: { created_at: 'desc' },
        }),
        fastify.prisma.businessAccount.count({ where }),
      ]);

      return {
        data: accounts,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    },
  });

  // Get business account by ID
  fastify.get('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get business account by ID',
      tags: ['Business'],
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

      const account = await fastify.prisma.businessAccount.findUnique({
        where: { id },
      });

      if (!account) {
        return reply.code(404).send({ error: 'Business account not found' });
      }

      if (account.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      return account;
    },
  });

  // Create business account
  fastify.post('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Create a new business account',
      tags: ['Business'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['account_name', 'account_type'],
        properties: {
          account_name: { type: 'string' },
          account_type: { type: 'string' },
          contact_person: { type: 'string' },
          email: { type: 'string', format: 'email' },
          phone: { type: 'string' },
          address: { type: 'string' },
          tax_id: { type: 'string' },
          status: { type: 'string', default: 'active' },
          notes: { type: 'string' },
          attachments: { type: 'array' },
          custom_fields: { type: 'object' },
        },
      },
    },
    handler: async (request, reply) => {
      const data = request.body;

      const account = await fastify.prisma.businessAccount.create({
        data: {
          ...data,
          created_by_user: request.user.email,
          created_by_id: request.user.id,
          created_by: request.user.email,
        },
      });

      return reply.code(201).send(account);
    },
  });

  // Update business account
  fastify.patch('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Update business account by ID',
      tags: ['Business'],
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
          account_name: { type: 'string' },
          account_type: { type: 'string' },
          contact_person: { type: 'string' },
          email: { type: 'string', format: 'email' },
          phone: { type: 'string' },
          address: { type: 'string' },
          tax_id: { type: 'string' },
          status: { type: 'string' },
          notes: { type: 'string' },
          attachments: { type: 'array' },
          custom_fields: { type: 'object' },
        },
      },
    },
    handler: async (request, reply) => {
      const { id } = request.params;
      const data = request.body;

      const existing = await fastify.prisma.businessAccount.findUnique({
        where: { id },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Business account not found' });
      }

      if (existing.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      const account = await fastify.prisma.businessAccount.update({
        where: { id },
        data,
      });

      return account;
    },
  });

  // Delete business account
  fastify.delete('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Delete business account by ID',
      tags: ['Business'],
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

      const existing = await fastify.prisma.businessAccount.findUnique({
        where: { id },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Business account not found' });
      }

      if (existing.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      await fastify.prisma.businessAccount.delete({
        where: { id },
      });

      return { message: 'Business account deleted successfully' };
    },
  });
}
