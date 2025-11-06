export default async function salePropertyRoutes(fastify, options) {
  // Get all sale properties
  fastify.get('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get all sale properties with optional filters',
      tags: ['Sale Properties'],
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          status: { type: 'string', enum: ['available', 'under-contract', 'sold'] },
          property_type: { type: 'string' },
          city: { type: 'string' },
          country: { type: 'string' },
          min_price: { type: 'string' },
          max_price: { type: 'string' },
          page: { type: 'integer', minimum: 1, default: 1 },
          limit: { type: 'integer', minimum: 1, maximum: 200, default: 50 },
        },
      },
    },
    handler: async (request, reply) => {
      const { status, property_type, city, country, min_price, max_price, page = 1, limit = 50 } = request.query;

      const where = {
        created_by_user: request.user.email,
        ...(status && { status }),
        ...(property_type && { property_type }),
        ...(city && { city: { contains: city, mode: 'insensitive' } }),
        ...(country && { country: { contains: country, mode: 'insensitive' } }),
        ...(min_price && { sale_price: { gte: min_price } }),
        ...(max_price && { sale_price: { lte: max_price } }),
      };

      const [properties, total] = await Promise.all([
        fastify.prisma.saleProperty.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          include: {
            sales_manager: {
              select: { id: true, name: true, email: true, phone: true },
            },
            owner: {
              select: { id: true, name: true, email: true },
            },
          },
          orderBy: { created_at: 'desc' },
        }),
        fastify.prisma.saleProperty.count({ where }),
      ]);

      return {
        data: properties,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    },
  });

  // Get sale property by ID
  fastify.get('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get sale property by ID',
      tags: ['Sale Properties'],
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

      const property = await fastify.prisma.saleProperty.findUnique({
        where: { id },
        include: {
          sales_manager: true,
          owner: true,
          transactions: {
            orderBy: { date: 'desc' },
          },
        },
      });

      if (!property) {
        return reply.code(404).send({ error: 'Sale property not found' });
      }

      if (property.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      return property;
    },
  });

  // Create sale property
  fastify.post('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Create a new sale property',
      tags: ['Sale Properties'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['name', 'sale_price'],
        properties: {
          name: { type: 'string' },
          address: { type: 'string' },
          city: { type: 'string' },
          country: { type: 'string' },
          description: { type: 'string' },
          sale_price: { type: 'string' },
          currency: { type: 'string', default: 'USD' },
          property_type: { type: 'string' },
          bedrooms: { type: 'integer' },
          bathrooms: { type: 'integer' },
          area_sqft: { type: 'string' },
          year_built: { type: 'integer' },
          status: { type: 'string', default: 'available' },
          sales_manager_id: { type: 'string' },
          owner_id: { type: 'string' },
          attachments: { type: 'array' },
          custom_fields: { type: 'object' },
        },
      },
    },
    handler: async (request, reply) => {
      const data = request.body;

      const property = await fastify.prisma.saleProperty.create({
        data: {
          ...data,
          created_by_user: request.user.email,
          created_by_id: request.user.id,
          created_by: request.user.email,
        },
      });

      return reply.code(201).send(property);
    },
  });

  // Update sale property
  fastify.patch('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Update sale property by ID',
      tags: ['Sale Properties'],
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
          description: { type: 'string' },
          sale_price: { type: 'string' },
          currency: { type: 'string' },
          property_type: { type: 'string' },
          bedrooms: { type: 'integer' },
          bathrooms: { type: 'integer' },
          area_sqft: { type: 'string' },
          year_built: { type: 'integer' },
          status: { type: 'string' },
          sales_manager_id: { type: 'string' },
          owner_id: { type: 'string' },
          attachments: { type: 'array' },
          custom_fields: { type: 'object' },
        },
      },
    },
    handler: async (request, reply) => {
      const { id } = request.params;
      const data = request.body;

      const existing = await fastify.prisma.saleProperty.findUnique({
        where: { id },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Sale property not found' });
      }

      if (existing.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      const property = await fastify.prisma.saleProperty.update({
        where: { id },
        data,
      });

      return property;
    },
  });

  // Delete sale property
  fastify.delete('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Delete sale property by ID',
      tags: ['Sale Properties'],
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

      const existing = await fastify.prisma.saleProperty.findUnique({
        where: { id },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Sale property not found' });
      }

      if (existing.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      await fastify.prisma.saleProperty.delete({
        where: { id },
      });

      return { message: 'Sale property deleted successfully' };
    },
  });
}
