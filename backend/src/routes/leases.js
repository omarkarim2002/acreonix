export default async function leaseRoutes(fastify, options) {
  // Get all leases
  fastify.get('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get all leases with optional filters',
      tags: ['Leases'],
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          property_id: { type: 'string' },
          tenant_id: { type: 'string' },
          status: { type: 'string', enum: ['draft', 'active', 'expired', 'terminated'] },
          page: { type: 'integer', minimum: 1, default: 1 },
          limit: { type: 'integer', minimum: 1, maximum: 200, default: 50 },
        },
      },
    },
    handler: async (request, reply) => {
      const { property_id, tenant_id, status, page = 1, limit = 50 } = request.query;

      const where = {
        created_by_user: request.user.email,
        ...(property_id && { property_id }),
        ...(tenant_id && { tenant_id }),
        ...(status && { status }),
      };

      const [leases, total] = await Promise.all([
        fastify.prisma.lease.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          include: {
            property: {
              select: { id: true, name: true, address: true },
            },
            tenant: {
              select: { id: true, name: true, email: true, phone: true },
            },
            documents: {
              select: { id: true, document_type: true, file_url: true },
            },
          },
          orderBy: { created_at: 'desc' },
        }),
        fastify.prisma.lease.count({ where }),
      ]);

      return {
        data: leases,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    },
  });

  // Get lease by ID
  fastify.get('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get lease by ID',
      tags: ['Leases'],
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

      const lease = await fastify.prisma.lease.findUnique({
        where: { id },
        include: {
          property: true,
          tenant: true,
          documents: true,
          transactions: {
            orderBy: { date: 'desc' },
          },
        },
      });

      if (!lease) {
        return reply.code(404).send({ error: 'Lease not found' });
      }

      if (lease.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      return lease;
    },
  });

  // Create lease
  fastify.post('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Create a new lease',
      tags: ['Leases'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['property_id', 'tenant_id', 'rent_amount', 'lease_start', 'lease_end'],
        properties: {
          property_id: { type: 'string' },
          tenant_id: { type: 'string' },
          rent_amount: { type: 'string' },
          rent_frequency: { type: 'string' },
          security_deposit: { type: 'string' },
          currency: { type: 'string', default: 'USD' },
          lease_start: { type: 'string', format: 'date' },
          lease_end: { type: 'string', format: 'date' },
          lease_terms: { type: 'string' },
          status: { type: 'string', default: 'draft' },
          additional_tenant_ids: { type: 'array' },
          attachments: { type: 'array' },
          custom_fields: { type: 'object' },
        },
      },
    },
    handler: async (request, reply) => {
      const data = request.body;

      const lease = await fastify.prisma.lease.create({
        data: {
          ...data,
          created_by_user: request.user.email,
          created_by_id: request.user.id,
          created_by: request.user.email,
        },
      });

      return reply.code(201).send(lease);
    },
  });

  // Update lease
  fastify.patch('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Update lease by ID',
      tags: ['Leases'],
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
          rent_amount: { type: 'string' },
          rent_frequency: { type: 'string' },
          security_deposit: { type: 'string' },
          currency: { type: 'string' },
          lease_start: { type: 'string', format: 'date' },
          lease_end: { type: 'string', format: 'date' },
          lease_terms: { type: 'string' },
          status: { type: 'string' },
          generated_pdf_url: { type: 'string' },
          additional_tenant_ids: { type: 'array' },
          attachments: { type: 'array' },
          custom_fields: { type: 'object' },
        },
      },
    },
    handler: async (request, reply) => {
      const { id } = request.params;
      const data = request.body;

      const existing = await fastify.prisma.lease.findUnique({
        where: { id },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Lease not found' });
      }

      if (existing.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      const lease = await fastify.prisma.lease.update({
        where: { id },
        data,
      });

      return lease;
    },
  });

  // Delete lease
  fastify.delete('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Delete lease by ID',
      tags: ['Leases'],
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

      const existing = await fastify.prisma.lease.findUnique({
        where: { id },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Lease not found' });
      }

      if (existing.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      await fastify.prisma.lease.delete({
        where: { id },
      });

      return { message: 'Lease deleted successfully' };
    },
  });
}
