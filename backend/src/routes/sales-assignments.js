export default async function salesAssignmentRoutes(fastify, options) {
  // Get all sales assignments
  fastify.get('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get all sales assignments with optional filters',
      tags: ['Sales Assignments'],
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          sales_manager_id: { type: 'string' },
          sale_property_id: { type: 'string' },
          status: { type: 'string' },
          page: { type: 'integer', minimum: 1, default: 1 },
          limit: { type: 'integer', minimum: 1, maximum: 200, default: 50 },
        },
      },
    },
    handler: async (request, reply) => {
      const { sales_manager_id, sale_property_id, status, page = 1, limit = 50 } = request.query;

      const where = {
        ...(sales_manager_id && { sales_manager_id }),
        ...(sale_property_id && { sale_property_id }),
        ...(status && { status }),
      };

      const [assignments, total] = await Promise.all([
        fastify.prisma.salesAssignment.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          include: {
            manager: {
              select: { id: true, name: true, email: true, phone: true },
            },
            property: {
              select: { id: true, address: true, listing_price: true, status: true },
            },
          },
          orderBy: { created_at: 'desc' },
        }),
        fastify.prisma.salesAssignment.count({ where }),
      ]);

      return {
        data: assignments,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    },
  });

  // Get assignment by ID
  fastify.get('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get sales assignment by ID',
      tags: ['Sales Assignments'],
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

      const assignment = await fastify.prisma.salesAssignment.findUnique({
        where: { id },
        include: {
          manager: true,
          property: true,
        },
      });

      if (!assignment) {
        return reply.code(404).send({ error: 'Sales assignment not found' });
      }

      return assignment;
    },
  });

  // Create assignment
  fastify.post('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Create a new sales assignment',
      tags: ['Sales Assignments'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['sales_manager_id', 'sale_property_id', 'assigned_date'],
        properties: {
          sales_manager_id: { type: 'string' },
          sale_property_id: { type: 'string' },
          commission_rate: { type: 'number' },
          assigned_date: { type: 'string' },
          status: { type: 'string' },
        },
      },
    },
    handler: async (request, reply) => {
      const data = request.body;

      try {
        const assignment = await fastify.prisma.salesAssignment.create({
          data,
        });

        return reply.code(201).send(assignment);
      } catch (error) {
        if (error.code === 'P2002') {
          return reply.code(400).send({
            error: 'This manager is already assigned to this property',
          });
        }
        throw error;
      }
    },
  });

  // Update assignment
  fastify.patch('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Update sales assignment by ID',
      tags: ['Sales Assignments'],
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
          commission_rate: { type: 'number' },
          assigned_date: { type: 'string' },
          status: { type: 'string' },
        },
      },
    },
    handler: async (request, reply) => {
      const { id } = request.params;
      const data = request.body;

      const existing = await fastify.prisma.salesAssignment.findUnique({
        where: { id },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Sales assignment not found' });
      }

      const assignment = await fastify.prisma.salesAssignment.update({
        where: { id },
        data,
      });

      return assignment;
    },
  });

  // Delete assignment
  fastify.delete('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Delete sales assignment by ID',
      tags: ['Sales Assignments'],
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

      const existing = await fastify.prisma.salesAssignment.findUnique({
        where: { id },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Sales assignment not found' });
      }

      await fastify.prisma.salesAssignment.delete({
        where: { id },
      });

      return { message: 'Sales assignment deleted successfully' };
    },
  });
}
