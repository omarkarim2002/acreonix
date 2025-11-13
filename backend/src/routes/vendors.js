export default async function vendorRoutes(fastify, options) {
  // Get all vendors
  fastify.get('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get all vendors with optional filters',
      tags: ['Vendors'],
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          service_type: { type: 'string' },
          search: { type: 'string' },
          page: { type: 'integer', minimum: 1, default: 1 },
          limit: { type: 'integer', minimum: 1, maximum: 200, default: 50 },
        },
      },
    },
    handler: async (request, reply) => {
      const { service_type, search, page = 1, limit = 50 } = request.query;

      const where = {
        created_by_user: request.user.email,
        ...(service_type && { service_type }),
        ...(search && {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { company_name: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
          ],
        }),
      };

      const [vendors, total] = await Promise.all([
        fastify.prisma.vendor.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          include: {
            maintenance_requests: {
              select: { id: true, status: true },
            },
          },
          orderBy: { created_at: 'desc' },
        }),
        fastify.prisma.vendor.count({ where }),
      ]);

      return {
        data: vendors,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    },
  });

  // Get vendor by ID
  fastify.get('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get vendor by ID',
      tags: ['Vendors'],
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

      const vendor = await fastify.prisma.vendor.findUnique({
        where: { id },
        include: {
          maintenance_requests: {
            include: {
              property: {
                select: { id: true, name: true },
              },
            },
            orderBy: { created_at: 'desc' },
          },
        },
      });

      if (!vendor) {
        return reply.code(404).send({ error: 'Vendor not found' });
      }

      if (vendor.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      return vendor;
    },
  });

  // Create vendor
  fastify.post('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Create a new vendor',
      tags: ['Vendors'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string' },
          email: { type: 'string', format: 'email' },
          phone: { type: 'string' },
          company: { type: 'string' },
          service_type: { type: 'string' },
          license_number: { type: 'string' },
          address: { type: 'string' },
          notes: { type: 'string' },
          attachments: { type: 'array' },
          custom_fields: { type: 'object' },
        },
      },
    },
    handler: async (request, reply) => {
      const raw = request.body;
      // Map deprecated company_name to company if provided
      const data = { ...raw };
      if (data.company_name && !data.company) {
        data.company = data.company_name;
        delete data.company_name;
      }

      const vendor = await fastify.prisma.vendor.create({
        data: {
          ...data,
          created_by_user: request.user.email,
          created_by: request.user.email,
        },
      });

      return reply.code(201).send(vendor);
    },
  });

  // Update vendor
  fastify.patch('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Update vendor by ID',
      tags: ['Vendors'],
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
          company_name: { type: 'string' },
          service_type: { type: 'string' },
          license_number: { type: 'string' },
          address: { type: 'string' },
          notes: { type: 'string' },
          attachments: { type: 'array' },
          custom_fields: { type: 'object' },
        },
      },
    },
    handler: async (request, reply) => {
      const { id } = request.params;
      const data = request.body;

      const existing = await fastify.prisma.vendor.findUnique({
        where: { id },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Vendor not found' });
      }

      if (existing.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      const vendor = await fastify.prisma.vendor.update({
        where: { id },
        data,
      });

      return vendor;
    },
  });

  // Delete vendor
  fastify.delete('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Delete vendor by ID',
      tags: ['Vendors'],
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

      const existing = await fastify.prisma.vendor.findUnique({
        where: { id },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Vendor not found' });
      }

      if (existing.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      await fastify.prisma.vendor.delete({
        where: { id },
      });

      return { message: 'Vendor deleted successfully' };
    },
  });
}
