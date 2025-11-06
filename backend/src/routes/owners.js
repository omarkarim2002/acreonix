export default async function ownerRoutes(fastify, options) {
  // Get all property owners
  fastify.get('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get all property owners with optional filters',
      tags: ['Property Owners'],
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          search: { type: 'string' },
          page: { type: 'integer', minimum: 1, default: 1 },
          limit: { type: 'integer', minimum: 1, maximum: 200, default: 50 },
        },
      },
    },
    handler: async (request, reply) => {
      const { search, page = 1, limit = 50 } = request.query;

      const where = {
        created_by_user: request.user.email,
        ...(search && {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
            { phone: { contains: search, mode: 'insensitive' } },
          ],
        }),
      };

      const [owners, total] = await Promise.all([
        fastify.prisma.propertyOwner.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          include: {
            properties: {
              select: { id: true, name: true, address: true, status: true },
            },
          },
          orderBy: { created_at: 'desc' },
        }),
        fastify.prisma.propertyOwner.count({ where }),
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

  // Get owner by ID
  fastify.get('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get property owner by ID',
      tags: ['Property Owners'],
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

      const owner = await fastify.prisma.propertyOwner.findUnique({
        where: { id },
        include: {
          properties: {
            include: {
              tenants: {
                where: { status: 'active' },
              },
            },
          },
        },
      });

      if (!owner) {
        return reply.code(404).send({ error: 'Property owner not found' });
      }

      if (owner.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      return owner;
    },
  });

  // Create owner
  fastify.post('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Create a new property owner',
      tags: ['Property Owners'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['name', 'email'],
        properties: {
          name: { type: 'string' },
          email: { type: 'string', format: 'email' },
          phone: { type: 'string' },
          address: { type: 'string' },
          tax_id: { type: 'string' },
          attachments: { type: 'array' },
          custom_fields: { type: 'object' },
        },
      },
    },
    handler: async (request, reply) => {
      const data = request.body;

      const owner = await fastify.prisma.propertyOwner.create({
        data: {
          ...data,
          created_by_user: request.user.email,
          created_by_id: request.user.id,
          created_by: request.user.email,
        },
      });

      return reply.code(201).send(owner);
    },
  });

  // Update owner
  fastify.patch('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Update property owner by ID',
      tags: ['Property Owners'],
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
          tax_id: { type: 'string' },
          attachments: { type: 'array' },
          custom_fields: { type: 'object' },
        },
      },
    },
    handler: async (request, reply) => {
      const { id } = request.params;
      const data = request.body;

      const existing = await fastify.prisma.propertyOwner.findUnique({
        where: { id },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Property owner not found' });
      }

      if (existing.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      const owner = await fastify.prisma.propertyOwner.update({
        where: { id },
        data,
      });

      return owner;
    },
  });

  // Delete owner
  fastify.delete('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Delete property owner by ID',
      tags: ['Property Owners'],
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

      const existing = await fastify.prisma.propertyOwner.findUnique({
        where: { id },
        include: { properties: true },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Property owner not found' });
      }

      if (existing.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      if (existing.properties.length > 0) {
        return reply.code(400).send({
          error: 'Cannot delete owner with associated properties',
        });
      }

      await fastify.prisma.propertyOwner.delete({
        where: { id },
      });

      return { message: 'Property owner deleted successfully' };
    },
  });
}
