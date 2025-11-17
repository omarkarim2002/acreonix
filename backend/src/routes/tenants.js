export default async function tenantRoutes(fastify, options) {
  // Get all tenants
  fastify.get('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get all tenants with optional filters',
      tags: ['Tenants'],
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          property_id: { type: 'string' },
          status: { type: 'string', enum: ['active', 'inactive'] },
          search: { type: 'string' },
          page: { type: 'integer', minimum: 1, default: 1 },
          limit: { type: 'integer', minimum: 1, maximum: 200, default: 50 },
        },
      },
    },
    handler: async (request, reply) => {
      const { property_id, status, search, page = 1, limit = 50 } = request.query;

      const where = {
        created_by_user: request.user.email,
        ...(property_id && { property_id }),
        ...(status && { status }),
        ...(search && {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
            { phone: { contains: search, mode: 'insensitive' } },
          ],
        }),
      };

      const [tenants, total] = await Promise.all([
        fastify.prisma.tenant.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          include: {
            property: {
              select: { id: true, name: true, address: true },
            },
            leases: {
              where: { status: 'active' },
              select: { id: true, rent_amount: true, lease_start_date: true, lease_end_date: true },
            },
          },
          orderBy: { created_at: 'desc' },
        }),
        fastify.prisma.tenant.count({ where }),
      ]);

      return {
        data: tenants,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    },
  });

  // Get tenant by ID
  fastify.get('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get tenant by ID',
      tags: ['Tenants'],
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

      const tenant = await fastify.prisma.tenant.findUnique({
        where: { id },
        include: {
          property: true,
          leases: {
            orderBy: { created_at: 'desc' },
          },
          transactions: {
            orderBy: { date: 'desc' },
            take: 20,
          },
        },
      });

      if (!tenant) {
        return reply.code(404).send({ error: 'Tenant not found' });
      }

      if (tenant.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      return tenant;
    },
  });

  // Create tenant
  fastify.post('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Create a new tenant',
      tags: ['Tenants'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['name', 'email', 'property_id'],
        properties: {
          name: { type: 'string' },
          email: { type: 'string', format: 'email' },
          phone: { type: 'string' },
          emergency_contact: { type: 'string' },
          property_id: { type: 'string' },
          lease_start: { type: 'string', format: 'date' },
          lease_end: { type: 'string', format: 'date' },
          security_deposit: { type: 'string' },
          currency: { type: 'string', default: 'USD' },
          status: { type: 'string', default: 'active' },
          rent_frequency: { type: 'string' },
          rent_payment_method: { type: 'string' },
          messaging_permissions: { type: 'object' },
          attachments: { type: 'array' },
          custom_fields: { type: 'object' },
        },
      },
    },
    handler: async (request, reply) => {
      const data = request.body;

      // Convert date strings to ISO DateTime if provided
      const tenantData = {
        ...data,
        created_by_user: request.user.email,
        created_by: request.user.email,
      };

      // Convert lease dates if provided
      if (tenantData.lease_start) {
        tenantData.lease_start = new Date(tenantData.lease_start).toISOString();
      }
      if (tenantData.lease_end) {
        tenantData.lease_end = new Date(tenantData.lease_end).toISOString();
      }

      // Filter out empty string values for optional fields
      if (tenantData.property_id === '') delete tenantData.property_id;
      if (tenantData.emergency_contact === '') tenantData.emergency_contact = null;
      if (tenantData.occupation === '') tenantData.occupation = null;
      if (tenantData.notes === '') tenantData.notes = null;

      // Remove invalid fields that don't exist in schema
      delete tenantData.currency; // Use security_deposit_currency instead

      const tenant = await fastify.prisma.tenant.create({
        data: tenantData,
      });

      return reply.code(201).send(tenant);
    },
  });

  // Update tenant
  fastify.patch('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Update tenant by ID',
      tags: ['Tenants'],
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
          emergency_contact: { type: 'string' },
          property_id: { type: 'string' },
          lease_start: { type: 'string', format: 'date' },
          lease_end: { type: 'string', format: 'date' },
          security_deposit: { type: 'string' },
          currency: { type: 'string' },
          status: { type: 'string' },
          rent_frequency: { type: 'string' },
          rent_payment_method: { type: 'string' },
          messaging_permissions: { type: 'object' },
          attachments: { type: 'array' },
          custom_fields: { type: 'object' },
        },
      },
    },
    handler: async (request, reply) => {
      const { id } = request.params;
      const data = request.body;

      const existing = await fastify.prisma.tenant.findUnique({
        where: { id },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Tenant not found' });
      }

      if (existing.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      // Convert date strings to ISO DateTime if provided
      const updateData = { ...data };
      if (updateData.lease_start) {
        updateData.lease_start = new Date(updateData.lease_start).toISOString();
      }
      if (updateData.lease_end) {
        updateData.lease_end = new Date(updateData.lease_end).toISOString();
      }

      // Remove fields that shouldn't be updated
      delete updateData.property;
      delete updateData.leases;
      delete updateData.transactions;
      delete updateData.created_at;
      delete updateData.updated_at;
      delete updateData.created_by;
      delete updateData.created_by_user;
      delete updateData.id;

      const tenant = await fastify.prisma.tenant.update({
        where: { id },
        data: updateData,
      });

      return tenant;
    },
  });

  // Delete tenant
  fastify.delete('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Delete tenant by ID',
      tags: ['Tenants'],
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

      const existing = await fastify.prisma.tenant.findUnique({
        where: { id },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Tenant not found' });
      }

      if (existing.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      await fastify.prisma.tenant.delete({
        where: { id },
      });

      return { message: 'Tenant deleted successfully' };
    },
  });
}
