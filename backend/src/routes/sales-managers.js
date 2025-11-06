export default async function salesManagerRoutes(fastify, options) {
  // Get all sales managers
  fastify.get('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get all sales managers with optional filters',
      tags: ['Sales Managers'],
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          company_id: { type: 'string' },
          search: { type: 'string' },
          page: { type: 'integer', minimum: 1, default: 1 },
          limit: { type: 'integer', minimum: 1, maximum: 200, default: 50 },
        },
      },
    },
    handler: async (request, reply) => {
      const { company_id, search, page = 1, limit = 50 } = request.query;

      const where = {
        created_by_user: request.user.email,
        ...(company_id && { company_id }),
        ...(search && {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
            { phone: { contains: search, mode: 'insensitive' } },
          ],
        }),
      };

      const [managers, total] = await Promise.all([
        fastify.prisma.salesManager.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          include: {
            company: {
              select: { id: true, name: true },
            },
            sale_properties: {
              select: { id: true, name: true, sale_price: true, status: true },
            },
          },
          orderBy: { created_at: 'desc' },
        }),
        fastify.prisma.salesManager.count({ where }),
      ]);

      return {
        data: managers,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    },
  });

  // Get sales manager by ID
  fastify.get('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get sales manager by ID',
      tags: ['Sales Managers'],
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

      const manager = await fastify.prisma.salesManager.findUnique({
        where: { id },
        include: {
          company: true,
          sale_properties: {
            include: {
              transactions: true,
            },
          },
        },
      });

      if (!manager) {
        return reply.code(404).send({ error: 'Sales manager not found' });
      }

      if (manager.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      return manager;
    },
  });

  // Create sales manager
  fastify.post('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Create a new sales manager',
      tags: ['Sales Managers'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['name', 'email'],
        properties: {
          name: { type: 'string' },
          email: { type: 'string', format: 'email' },
          phone: { type: 'string' },
          company_id: { type: 'string' },
          license_number: { type: 'string' },
          commission_rate: { type: 'string' },
          notes: { type: 'string' },
          attachments: { type: 'array' },
          custom_fields: { type: 'object' },
        },
      },
    },
    handler: async (request, reply) => {
      const data = request.body;

      const manager = await fastify.prisma.salesManager.create({
        data: {
          ...data,
          created_by_user: request.user.email,
          created_by_id: request.user.id,
          created_by: request.user.email,
        },
      });

      return reply.code(201).send(manager);
    },
  });

  // Update sales manager
  fastify.patch('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Update sales manager by ID',
      tags: ['Sales Managers'],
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
          company_id: { type: 'string' },
          license_number: { type: 'string' },
          commission_rate: { type: 'string' },
          notes: { type: 'string' },
          attachments: { type: 'array' },
          custom_fields: { type: 'object' },
        },
      },
    },
    handler: async (request, reply) => {
      const { id } = request.params;
      const data = request.body;

      const existing = await fastify.prisma.salesManager.findUnique({
        where: { id },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Sales manager not found' });
      }

      if (existing.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      const manager = await fastify.prisma.salesManager.update({
        where: { id },
        data,
      });

      return manager;
    },
  });

  // Delete sales manager
  fastify.delete('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Delete sales manager by ID',
      tags: ['Sales Managers'],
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

      const existing = await fastify.prisma.salesManager.findUnique({
        where: { id },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Sales manager not found' });
      }

      if (existing.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      await fastify.prisma.salesManager.delete({
        where: { id },
      });

      return { message: 'Sales manager deleted successfully' };
    },
  });
}
