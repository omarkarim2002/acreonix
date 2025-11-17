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
              select: { id: true, file_name: true, file_url: true },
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
        required: ['property_id', 'tenant_id', 'rent_amount', 'lease_start_date', 'lease_end_date'],
        properties: {
          property_id: { type: 'string' },
          tenant_id: { type: 'string' },
          rent_amount: { type: 'string' },
          rent_frequency: { type: 'string' },
          security_deposit: { type: 'string' },
          currency: { type: 'string', default: 'USD' },
          lease_start_date: { type: 'string', format: 'date' },
          lease_end_date: { type: 'string', format: 'date' },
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

      // Convert date strings to ISO DateTime if provided
      const leaseData = {
        ...data,
        created_by_user: request.user.email,
        created_by: request.user.email,
      };

      // Convert lease dates
      if (leaseData.lease_start_date) {
        leaseData.lease_start_date = new Date(leaseData.lease_start_date).toISOString();
      }
      if (leaseData.lease_end_date) {
        leaseData.lease_end_date = new Date(leaseData.lease_end_date).toISOString();
      }

      // Filter out empty string values
      if (leaseData.property_id === '') delete leaseData.property_id;
      if (leaseData.tenant_id === '') delete leaseData.tenant_id;
      if (leaseData.lease_terms === '') leaseData.lease_terms = null;

      const lease = await fastify.prisma.lease.create({
        data: leaseData,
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
          lease_start_date: { type: 'string', format: 'date' },
          lease_end_date: { type: 'string', format: 'date' },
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

      // Convert date strings to ISO DateTime if provided
      const updateData = { ...data };
      if (updateData.lease_start_date) {
        updateData.lease_start_date = new Date(updateData.lease_start_date).toISOString();
      }
      if (updateData.lease_end_date) {
        updateData.lease_end_date = new Date(updateData.lease_end_date).toISOString();
      }

      // Remove relational and read-only fields
      delete updateData.property;
      delete updateData.tenant;
      delete updateData.documents;
      delete updateData.transactions;
      delete updateData.created_at;
      delete updateData.updated_at;
      delete updateData.created_by;
      delete updateData.created_by_user;
      delete updateData.id;

      const lease = await fastify.prisma.lease.update({
        where: { id },
        data: updateData,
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
