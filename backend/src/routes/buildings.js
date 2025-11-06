export default async function buildingRoutes(fastify, options) {
  // Get all buildings
  fastify.get('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get all buildings with optional filters',
      tags: ['Buildings'],
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          city: { type: 'string' },
          country: { type: 'string' },
          search: { type: 'string' },
          page: { type: 'integer', minimum: 1, default: 1 },
          limit: { type: 'integer', minimum: 1, maximum: 200, default: 50 },
        },
      },
    },
    handler: async (request, reply) => {
      const { city, country, search, page = 1, limit = 50 } = request.query;

      const where = {
        created_by_user: request.user.email,
        ...(city && { city: { contains: city, mode: 'insensitive' } }),
        ...(country && { country: { contains: country, mode: 'insensitive' } }),
        ...(search && {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { address: { contains: search, mode: 'insensitive' } },
          ],
        }),
      };

      const [buildings, total] = await Promise.all([
        fastify.prisma.building.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          include: {
            properties: {
              select: { id: true, name: true, status: true },
            },
          },
          orderBy: { created_at: 'desc' },
        }),
        fastify.prisma.building.count({ where }),
      ]);

      return {
        data: buildings,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    },
  });

  // Get building by ID
  fastify.get('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get building by ID',
      tags: ['Buildings'],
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

      const building = await fastify.prisma.building.findUnique({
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

      if (!building) {
        return reply.code(404).send({ error: 'Building not found' });
      }

      if (building.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      return building;
    },
  });

  // Create building
  fastify.post('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Create a new building',
      tags: ['Buildings'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string' },
          address: { type: 'string' },
          city: { type: 'string' },
          country: { type: 'string' },
          image_url: { type: 'string' },
          description: { type: 'string' },
          attachments: { type: 'array' },
          custom_fields: { type: 'object' },
        },
      },
    },
    handler: async (request, reply) => {
      const data = request.body;

      const building = await fastify.prisma.building.create({
        data: {
          ...data,
          created_by_user: request.user.email,
          created_by_id: request.user.id,
          created_by: request.user.email,
        },
      });

      return reply.code(201).send(building);
    },
  });

  // Update building
  fastify.patch('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Update building by ID',
      tags: ['Buildings'],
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
          address: { type: 'string' },
          city: { type: 'string' },
          country: { type: 'string' },
          image_url: { type: 'string' },
          description: { type: 'string' },
          attachments: { type: 'array' },
          custom_fields: { type: 'object' },
        },
      },
    },
    handler: async (request, reply) => {
      const { id } = request.params;
      const data = request.body;

      const existing = await fastify.prisma.building.findUnique({
        where: { id },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Building not found' });
      }

      if (existing.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      const building = await fastify.prisma.building.update({
        where: { id },
        data,
      });

      return building;
    },
  });

  // Delete building
  fastify.delete('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Delete building by ID',
      tags: ['Buildings'],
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

      const existing = await fastify.prisma.building.findUnique({
        where: { id },
        include: { properties: true },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Building not found' });
      }

      if (existing.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      if (existing.properties.length > 0) {
        return reply.code(400).send({
          error: 'Cannot delete building with associated properties',
        });
      }

      await fastify.prisma.building.delete({
        where: { id },
      });

      return { message: 'Building deleted successfully' };
    },
  });
}
