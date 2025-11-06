export default async function financeRoutes(fastify, options) {
  // Get all finance accounts
  fastify.get('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get all finance accounts with optional filters',
      tags: ['Finance'],
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          account_type: { type: 'string', enum: ['bank', 'cash', 'credit-card'] },
          currency: { type: 'string' },
          page: { type: 'integer', minimum: 1, default: 1 },
          limit: { type: 'integer', minimum: 1, maximum: 200, default: 50 },
        },
      },
    },
    handler: async (request, reply) => {
      const { account_type, currency, page = 1, limit = 50 } = request.query;

      const where = {
        created_by_user: request.user.email,
        ...(account_type && { account_type }),
        ...(currency && { currency }),
      };

      const [accounts, total] = await Promise.all([
        fastify.prisma.financeAccount.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          orderBy: { created_at: 'desc' },
        }),
        fastify.prisma.financeAccount.count({ where }),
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

  // Get finance account by ID
  fastify.get('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get finance account by ID',
      tags: ['Finance'],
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

      const account = await fastify.prisma.financeAccount.findUnique({
        where: { id },
      });

      if (!account) {
        return reply.code(404).send({ error: 'Finance account not found' });
      }

      if (account.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      return account;
    },
  });

  // Create finance account
  fastify.post('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Create a new finance account',
      tags: ['Finance'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['account_name', 'account_type'],
        properties: {
          account_name: { type: 'string' },
          account_number: { type: 'string' },
          account_type: { type: 'string', enum: ['bank', 'cash', 'credit-card'] },
          bank_name: { type: 'string' },
          currency: { type: 'string', default: 'USD' },
          balance: { type: 'string', default: '0' },
          description: { type: 'string' },
          custom_fields: { type: 'object' },
        },
      },
    },
    handler: async (request, reply) => {
      const data = request.body;

      const account = await fastify.prisma.financeAccount.create({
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

  // Update finance account
  fastify.patch('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Update finance account by ID',
      tags: ['Finance'],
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
          account_number: { type: 'string' },
          account_type: { type: 'string', enum: ['bank', 'cash', 'credit-card'] },
          bank_name: { type: 'string' },
          currency: { type: 'string' },
          balance: { type: 'string' },
          description: { type: 'string' },
          custom_fields: { type: 'object' },
        },
      },
    },
    handler: async (request, reply) => {
      const { id } = request.params;
      const data = request.body;

      const existing = await fastify.prisma.financeAccount.findUnique({
        where: { id },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Finance account not found' });
      }

      if (existing.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      const account = await fastify.prisma.financeAccount.update({
        where: { id },
        data,
      });

      return account;
    },
  });

  // Delete finance account
  fastify.delete('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Delete finance account by ID',
      tags: ['Finance'],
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

      const existing = await fastify.prisma.financeAccount.findUnique({
        where: { id },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Finance account not found' });
      }

      if (existing.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      await fastify.prisma.financeAccount.delete({
        where: { id },
      });

      return { message: 'Finance account deleted successfully' };
    },
  });
}
