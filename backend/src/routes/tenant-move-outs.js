export default async function tenantMoveOutRoutes(fastify, options) {
  // Get all tenant move-outs
  fastify.get('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get all tenant move-out records',
      tags: ['Tenant Move-Outs'],
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          tenant_id: { type: 'string' },
          property_id: { type: 'string' },
          page: { type: 'integer', minimum: 1, default: 1 },
          limit: { type: 'integer', minimum: 1, maximum: 200, default: 50 },
        },
      },
    },
    handler: async (request) => {
      const { tenant_id, property_id, page = 1, limit = 50 } = request.query;

      const where = {
        ...(tenant_id && { tenant_id }),
        ...(property_id && { property_id }),
      };

      const [moveOuts, total] = await Promise.all([
        fastify.prisma.tenantMoveOut.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          include: {
            tenant: {
              select: { id: true, name: true, email: true },
            },
          },
          orderBy: { created_at: 'desc' },
        }),
        fastify.prisma.tenantMoveOut.count({ where }),
      ]);

      return {
        data: moveOuts,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    },
  });

  // Get tenant move-out by ID
  fastify.get('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get tenant move-out by ID',
      tags: ['Tenant Move-Outs'],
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

      const moveOut = await fastify.prisma.tenantMoveOut.findUnique({
        where: { id },
        include: {
          tenant: true,
        },
      });

      if (!moveOut) {
        return reply.code(404).send({ error: 'Move-out record not found' });
      }

      return moveOut;
    },
  });

  // Create tenant move-out
  fastify.post('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Create a tenant move-out record',
      tags: ['Tenant Move-Outs'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['tenant_id', 'move_out_date'],
        properties: {
          tenant_id: { type: 'string' },
          property_id: { type: 'string' },
          move_out_date: { type: 'string' },
          final_inspection: { type: 'string' },
          deposit_returned: { type: 'string' },
        },
      },
    },
    handler: async (request, reply) => {
      const data = request.body;

      const moveOut = await fastify.prisma.tenantMoveOut.create({
        data,
      });

      return reply.code(201).send(moveOut);
    },
  });

  // Update tenant move-out
  fastify.patch('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Update tenant move-out record',
      tags: ['Tenant Move-Outs'],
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
          move_out_date: { type: 'string' },
          final_inspection: { type: 'string' },
          deposit_returned: { type: 'string' },
        },
      },
    },
    handler: async (request, reply) => {
      const { id } = request.params;
      const data = request.body;

      const existing = await fastify.prisma.tenantMoveOut.findUnique({
        where: { id },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Move-out record not found' });
      }

      const moveOut = await fastify.prisma.tenantMoveOut.update({
        where: { id },
        data,
      });

      return moveOut;
    },
  });

  // Delete tenant move-out
  fastify.delete('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Delete tenant move-out record',
      tags: ['Tenant Move-Outs'],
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

      const existing = await fastify.prisma.tenantMoveOut.findUnique({
        where: { id },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Move-out record not found' });
      }

      await fastify.prisma.tenantMoveOut.delete({
        where: { id },
      });

      return reply.code(204).send();
    },
  });
}
