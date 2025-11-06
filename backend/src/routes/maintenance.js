export default async function maintenanceRoutes(fastify, options) {
  // Get all maintenance requests
  fastify.get('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get all maintenance requests with optional filters',
      tags: ['Maintenance'],
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          property_id: { type: 'string' },
          tenant_id: { type: 'string' },
          vendor_id: { type: 'string' },
          status: { type: 'string', enum: ['pending', 'in-progress', 'completed', 'cancelled'] },
          priority: { type: 'string', enum: ['low', 'medium', 'high', 'urgent'] },
          page: { type: 'integer', minimum: 1, default: 1 },
          limit: { type: 'integer', minimum: 1, maximum: 200, default: 50 },
        },
      },
    },
    handler: async (request, reply) => {
      const { property_id, tenant_id, vendor_id, status, priority, page = 1, limit = 50 } = request.query;

      const where = {
        created_by_user: request.user.email,
        ...(property_id && { property_id }),
        ...(tenant_id && { tenant_id }),
        ...(vendor_id && { vendor_id }),
        ...(status && { status }),
        ...(priority && { priority }),
      };

      const [requests, total] = await Promise.all([
        fastify.prisma.maintenanceRequest.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          include: {
            property: {
              select: { id: true, name: true, address: true },
            },
            tenant: {
              select: { id: true, name: true, phone: true },
            },
            vendor: {
              select: { id: true, name: true, company_name: true, phone: true },
            },
          },
          orderBy: { created_at: 'desc' },
        }),
        fastify.prisma.maintenanceRequest.count({ where }),
      ]);

      return {
        data: requests,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    },
  });

  // Get maintenance request by ID
  fastify.get('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get maintenance request by ID',
      tags: ['Maintenance'],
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

      const maintenanceRequest = await fastify.prisma.maintenanceRequest.findUnique({
        where: { id },
        include: {
          property: true,
          tenant: true,
          vendor: true,
        },
      });

      if (!maintenanceRequest) {
        return reply.code(404).send({ error: 'Maintenance request not found' });
      }

      if (maintenanceRequest.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      return maintenanceRequest;
    },
  });

  // Create maintenance request
  fastify.post('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Create a new maintenance request',
      tags: ['Maintenance'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['property_id', 'title', 'description'],
        properties: {
          property_id: { type: 'string' },
          tenant_id: { type: 'string' },
          vendor_id: { type: 'string' },
          title: { type: 'string' },
          description: { type: 'string' },
          priority: { type: 'string', default: 'medium' },
          status: { type: 'string', default: 'pending' },
          estimated_cost: { type: 'string' },
          actual_cost: { type: 'string' },
          scheduled_date: { type: 'string', format: 'date' },
          completed_date: { type: 'string', format: 'date' },
          attachments: { type: 'array' },
          custom_fields: { type: 'object' },
        },
      },
    },
    handler: async (request, reply) => {
      const data = request.body;

      const maintenanceRequest = await fastify.prisma.maintenanceRequest.create({
        data: {
          ...data,
          created_by_user: request.user.email,
          created_by_id: request.user.id,
          created_by: request.user.email,
        },
      });

      return reply.code(201).send(maintenanceRequest);
    },
  });

  // Update maintenance request
  fastify.patch('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Update maintenance request by ID',
      tags: ['Maintenance'],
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
          vendor_id: { type: 'string' },
          title: { type: 'string' },
          description: { type: 'string' },
          priority: { type: 'string' },
          status: { type: 'string' },
          estimated_cost: { type: 'string' },
          actual_cost: { type: 'string' },
          scheduled_date: { type: 'string', format: 'date' },
          completed_date: { type: 'string', format: 'date' },
          attachments: { type: 'array' },
          custom_fields: { type: 'object' },
        },
      },
    },
    handler: async (request, reply) => {
      const { id } = request.params;
      const data = request.body;

      const existing = await fastify.prisma.maintenanceRequest.findUnique({
        where: { id },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Maintenance request not found' });
      }

      if (existing.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      const maintenanceRequest = await fastify.prisma.maintenanceRequest.update({
        where: { id },
        data,
      });

      return maintenanceRequest;
    },
  });

  // Delete maintenance request
  fastify.delete('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Delete maintenance request by ID',
      tags: ['Maintenance'],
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

      const existing = await fastify.prisma.maintenanceRequest.findUnique({
        where: { id },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Maintenance request not found' });
      }

      if (existing.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      await fastify.prisma.maintenanceRequest.delete({
        where: { id },
      });

      return { message: 'Maintenance request deleted successfully' };
    },
  });
}
