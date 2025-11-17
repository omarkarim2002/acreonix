export default async function managerRoutes(fastify, options) {
  // Get all property managers
  fastify.get('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get all property managers with optional filters',
      tags: ['Property Managers'],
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
        fastify.prisma.propertyManager.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          include: {
            company: {
              select: { id: true, company_name: true },
            },
            properties: {
              select: { id: true, name: true, address: true, status: true },
            },
          },
          orderBy: { created_at: 'desc' },
        }),
        fastify.prisma.propertyManager.count({ where }),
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

  // Get manager by ID
  fastify.get('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get property manager by ID',
      tags: ['Property Managers'],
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

      const manager = await fastify.prisma.propertyManager.findUnique({
        where: { id },
        include: {
          company: true,
          properties: {
            include: {
              tenants: {
                where: { status: 'active' },
              },
            },
          },
        },
      });

      if (!manager) {
        return reply.code(404).send({ error: 'Property manager not found' });
      }

      if (manager.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      return manager;
    },
  });

  // Create manager
  fastify.post('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Create a new property manager',
      tags: ['Property Managers'],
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
          notes: { type: 'string' },
          attachments: { type: 'array' },
          custom_fields: { type: 'object' },
        },
      },
    },
    handler: async (request, reply) => {
      const { company_id, ...data } = request.body;

      // Only include company_id if it's a valid non-empty string
      const managerData = {
        ...data,
        created_by_user: request.user.email,
        created_by: request.user.email,
      };

      if (company_id && company_id.trim() !== '') {
        managerData.company_id = company_id;
      }

      const manager = await fastify.prisma.propertyManager.create({
        data: managerData,
      });

      return reply.code(201).send(manager);
    },
  });

  // Update manager
  fastify.patch('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Update property manager by ID',
      tags: ['Property Managers'],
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
          notes: { type: 'string' },
          attachments: { type: 'array' },
          custom_fields: { type: 'object' },
        },
      },
    },
    handler: async (request, reply) => {
      const { id } = request.params;
      const { company_id, ...data } = request.body;

      const existing = await fastify.prisma.propertyManager.findUnique({
        where: { id },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Property manager not found' });
      }

      if (existing.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      // Only include company_id if it's a valid non-empty string
      const updateData = { ...data };
      if (company_id !== undefined) {
        updateData.company_id = company_id && company_id.trim() !== '' ? company_id : null;
      }

      const manager = await fastify.prisma.propertyManager.update({
        where: { id },
        data: updateData,
      });

      return manager;
    },
  });

  // Delete manager
  fastify.delete('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Delete property manager by ID',
      tags: ['Property Managers'],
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

      const existing = await fastify.prisma.propertyManager.findUnique({
        where: { id },
        include: { properties: true },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Property manager not found' });
      }

      if (existing.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      if (existing.properties.length > 0) {
        return reply.code(400).send({
          error: 'Cannot delete manager with associated properties',
        });
      }

      await fastify.prisma.propertyManager.delete({
        where: { id },
      });

      return { message: 'Property manager deleted successfully' };
    },
  });
}
