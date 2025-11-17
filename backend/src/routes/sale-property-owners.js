export default async function salePropertyOwnerRoutes(fastify) {
  // Get all sale property owners
  fastify.get('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get all sale property owners',
      tags: ['Sale Property Owners'],
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          page: { type: 'integer', minimum: 1, default: 1 },
          limit: { type: 'integer', minimum: 1, maximum: 200, default: 50 },
        },
      },
    },
    handler: async (request) => {
      const { page = 1, limit = 50 } = request.query;

      const where = {
        created_by_user: request.user.email,
      };

      const [owners, total] = await Promise.all([
        fastify.prisma.salePropertyOwner.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          include: {
            properties: {
              select: { id: true, name: true, listing_price: true, status: true },
            },
          },
          orderBy: { created_at: 'desc' },
        }),
        fastify.prisma.salePropertyOwner.count({ where }),
      ]);

      return {
        data: owners,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    },
  });

  // Get sale property owner by ID
  fastify.get('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get sale property owner by ID',
      tags: ['Sale Property Owners'],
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

      const owner = await fastify.prisma.salePropertyOwner.findUnique({
        where: { id },
        include: {
          properties: true,
        },
      });

      if (!owner) {
        return reply.code(404).send({ error: 'Sale property owner not found' });
      }

      if (owner.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      return owner;
    },
  });

  // Create sale property owner
  fastify.post('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Create a new sale property owner',
      tags: ['Sale Property Owners'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string' },
          email: { type: 'string', format: 'email' },
          phone: { type: 'string' },
          address: { type: 'string' },
          notes: { type: 'string' },
        },
      },
    },
    handler: async (request, reply) => {
      const data = request.body;

      const owner = await fastify.prisma.salePropertyOwner.create({
        data: {
          ...data,
          created_by_user: request.user.email,
        },
      });

      return reply.code(201).send(owner);
    },
  });

  // Update sale property owner
  fastify.patch('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Update sale property owner by ID',
      tags: ['Sale Property Owners'],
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
          name: { type: 'string' },
          email: { type: 'string', format: 'email' },
          phone: { type: 'string' },
          address: { type: 'string' },
          notes: { type: 'string' },
        },
      },
    },
    handler: async (request, reply) => {
      const { id } = request.params;
      const data = request.body;

      const existing = await fastify.prisma.salePropertyOwner.findUnique({
        where: { id },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Sale property owner not found' });
      }

      if (existing.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      const owner = await fastify.prisma.salePropertyOwner.update({
        where: { id },
        data,
      });

      return owner;
    },
  });

  // Delete sale property owner
  fastify.delete('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Delete sale property owner by ID',
      tags: ['Sale Property Owners'],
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

      const existing = await fastify.prisma.salePropertyOwner.findUnique({
        where: { id },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Sale property owner not found' });
      }

      if (existing.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      await fastify.prisma.salePropertyOwner.delete({
        where: { id },
      });

      return { message: 'Sale property owner deleted successfully' };
    },
  });
}
