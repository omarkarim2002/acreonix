export default async function propertyRoutes(fastify, options) {
  // Get all properties (with filters)
  fastify.get('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get all properties with optional filters',
      tags: ['Properties'],
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          owner_id: { type: 'string' },
          manager_id: { type: 'string' },
          status: { type: 'string' },
          property_type: { type: 'string' },
          city: { type: 'string' },
          country: { type: 'string' },
          page: { type: 'integer', minimum: 1, default: 1 },
          limit: { type: 'integer', minimum: 1, maximum: 200, default: 50 },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            data: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  name: { type: 'string' },
                  address: { type: 'string' },
                  city: { type: 'string' },
                  country: { type: 'string' },
                  owner_id: { type: 'string' },
                  manager_id: { type: 'string' },
                  monthly_rent: { type: 'string' },
                  currency: { type: 'string' },
                  property_type: { type: 'string' },
                  status: { type: 'string' },
                  created_by_user: { type: 'string' },
                  created_at: { type: 'string' },
                },
              },
            },
            pagination: {
              type: 'object',
              properties: {
                page: { type: 'integer' },
                limit: { type: 'integer' },
                total: { type: 'integer' },
                totalPages: { type: 'integer' },
              },
            },
          },
        },
      },
    },
    handler: async (request, reply) => {
      const {
        owner_id,
        manager_id,
        status,
        property_type,
        city,
        country,
        page = 1,
        limit = 50,
      } = request.query;

      const where = {
        created_by_user: request.user.email, // Multi-tenant isolation
        ...(owner_id && { owner: { id: owner_id } }),
        ...(manager_id && { manager: { id: manager_id } }),
        ...(status && { status }),
        ...(property_type && { property_type }),
        ...(city && { city: { contains: city, mode: 'insensitive' } }),
        ...(country && { country: { contains: country, mode: 'insensitive' } }),
      };

      console.log('[Properties GET] User email:', request.user.email);
      console.log('[Properties GET] Where clause:', JSON.stringify(where, null, 2));

      const [properties, total] = await Promise.all([
        fastify.prisma.property.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          include: {
            owner: {
              select: { id: true, name: true, email: true },
            },
            manager: {
              select: { id: true, name: true, email: true },
            },
          },
          orderBy: { created_at: 'desc' },
        }),
        fastify.prisma.property.count({ where }),
      ]);

      console.log('[Properties GET] Found', properties.length, 'properties out of', total, 'total');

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

  // Get property by ID
  fastify.get('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get property by ID',
      tags: ['Properties'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        required: ['id'],
        properties: {
          id: { type: 'string' },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            address: { type: 'string' },
            description: { type: 'string' },
            monthly_rent: { type: 'string' },
            status: { type: 'string' },
            owner: { type: 'object' },
            manager: { type: 'object' },
            tenants: { type: 'array' },
          },
        },
      },
    },
    handler: async (request, reply) => {
      const { id } = request.params;

      const property = await fastify.prisma.property.findUnique({
        where: { id },
        include: {
          owner: true,
          manager: true,
          tenants: {
            where: { status: 'active' },
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
              lease_start: true,
              lease_end: true,
            },
          },
          leases: {
            where: { status: 'active' },
            orderBy: { created_at: 'desc' },
            take: 5,
          },
          transactions: {
            orderBy: { date: 'desc' },
            take: 10,
          },
        },
      });

      if (!property) {
        return reply.code(404).send({ error: 'Property not found' });
      }

      // Multi-tenant check
      if (property.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      return property;
    },
  });

  // Create property
  fastify.post('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Create a new property',
      tags: ['Properties'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string' },
          address: { type: 'string' },
          city: { type: 'string' },
          country: { type: 'string' },
          owner_id: { type: 'string' },
          manager_id: { type: 'string' },
          description: { type: 'string' },
          monthly_rent: { type: 'string' },
          rent_period: { type: 'string' },
          currency: { type: 'string', default: 'USD' },
          property_type: { type: 'string' },
          status: { type: 'string', default: 'vacant' },
          attachments: { type: 'array' },
          custom_fields: { type: 'object' },
        },
      },
      response: {
        201: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            created_at: { type: 'string' },
          },
        },
      },
    },
    handler: async (request, reply) => {
      const {
        name,
        address,
        city,
        country,
        owner_id,
        manager_id,
        description,
        monthly_rent,
        currency,
        property_type,
        status,
        attachments,
        custom_fields,
      } = request.body || {};

      const isUuid = (v) => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v);

      const data = {
        name,
        ...(address && { address }),
        ...(city && { city }),
        ...(country && { country }),
        ...(description && { description }),
        ...(monthly_rent && { monthly_rent }), // Prisma Decimal accepts string
        ...(currency && { currency }),
        ...(property_type && { property_type }),
        ...(status && { status }),
        attachments: Array.isArray(attachments) ? attachments : undefined,
        custom_fields: custom_fields && typeof custom_fields === 'object' ? custom_fields : undefined,
        created_by_user: request.user.email,
        created_by: request.user.email,
      };

      if (isUuid(owner_id)) {
        data.owner = { connect: { id: owner_id } };
      }
      if (isUuid(manager_id)) {
        data.manager = { connect: { id: manager_id } };
      }

      const property = await fastify.prisma.property.create({ data });
      
      console.log('[Properties POST] Created property:', property.id, 'for user:', request.user.email);
      
      return reply.code(201).send(property);
    },
  });

  // Update property
  fastify.patch('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Update property by ID',
      tags: ['Properties'],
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
          owner_id: { type: 'string' },
          manager_id: { type: 'string' },
          description: { type: 'string' },
          monthly_rent: { type: 'string' },
          rent_period: { type: 'string' },
          currency: { type: 'string' },
          property_type: { type: 'string' },
          status: { type: 'string' },
          attachments: { type: 'array' },
          custom_fields: { type: 'object' },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            updated_at: { type: 'string' },
          },
        },
      },
    },
    handler: async (request, reply) => {
      const { id } = request.params;
      const {
        name,
        address,
        city,
        country,
        owner_id,
        manager_id,
        description,
        monthly_rent,
        currency,
        property_type,
        status,
        attachments,
        custom_fields,
      } = request.body || {};

      // Check ownership
      const existing = await fastify.prisma.property.findUnique({
        where: { id },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Property not found' });
      }

      if (existing.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      const isUuid = (v) => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v);

      const data = {
        ...(name && { name }),
        ...(address && { address }),
        ...(city && { city }),
        ...(country && { country }),
        ...(description && { description }),
        ...(monthly_rent && { monthly_rent }),
        ...(currency && { currency }),
        ...(property_type && { property_type }),
        ...(status && { status }),
        attachments: Array.isArray(attachments) ? attachments : undefined,
        custom_fields: custom_fields && typeof custom_fields === 'object' ? custom_fields : undefined,
      };

      if (isUuid(owner_id)) {
        data.owner = { connect: { id: owner_id } };
      }
      if (isUuid(manager_id)) {
        data.manager = { connect: { id: manager_id } };
      }

      const property = await fastify.prisma.property.update({ where: { id }, data });

      return property;
    },
  });

  // Delete property
  fastify.delete('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Delete property by ID',
      tags: ['Properties'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        required: ['id'],
        properties: {
          id: { type: 'string' },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            message: { type: 'string' },
          },
        },
      },
    },
    handler: async (request, reply) => {
      const { id } = request.params;

      // Check ownership
      const existing = await fastify.prisma.property.findUnique({
        where: { id },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Property not found' });
      }

      if (existing.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      await fastify.prisma.property.delete({
        where: { id },
      });

      return { message: 'Property deleted successfully' };
    },
  });
}
