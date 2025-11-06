export default async function legalRoutes(fastify, options) {
  // Get all legal cases
  fastify.get('/cases', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get all legal cases with optional filters',
      tags: ['Legal'],
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          property_id: { type: 'string' },
          tenant_id: { type: 'string' },
          status: { type: 'string', enum: ['open', 'in-progress', 'closed'] },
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

      const [cases, total] = await Promise.all([
        fastify.prisma.legalCase.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          include: {
            property: {
              select: { id: true, name: true },
            },
            tenant: {
              select: { id: true, name: true },
            },
          },
          orderBy: { created_at: 'desc' },
        }),
        fastify.prisma.legalCase.count({ where }),
      ]);

      return {
        data: cases,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    },
  });

  // Get compliance checks
  fastify.get('/compliance', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get all compliance checks with optional filters',
      tags: ['Legal'],
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          property_id: { type: 'string' },
          status: { type: 'string', enum: ['compliant', 'non-compliant', 'pending'] },
          page: { type: 'integer', minimum: 1, default: 1 },
          limit: { type: 'integer', minimum: 1, maximum: 200, default: 50 },
        },
      },
    },
    handler: async (request, reply) => {
      const { property_id, status, page = 1, limit = 50 } = request.query;

      const where = {
        created_by_user: request.user.email,
        ...(property_id && { property_id }),
        ...(status && { status }),
      };

      const [checks, total] = await Promise.all([
        fastify.prisma.complianceCheck.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          include: {
            property: {
              select: { id: true, name: true },
            },
          },
          orderBy: { check_date: 'desc' },
        }),
        fastify.prisma.complianceCheck.count({ where }),
      ]);

      return {
        data: checks,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    },
  });

  // Create legal case
  fastify.post('/cases', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Create a new legal case',
      tags: ['Legal'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['title', 'description'],
        properties: {
          property_id: { type: 'string' },
          tenant_id: { type: 'string' },
          title: { type: 'string' },
          description: { type: 'string' },
          case_number: { type: 'string' },
          status: { type: 'string', default: 'open' },
          filing_date: { type: 'string', format: 'date' },
          resolution_date: { type: 'string', format: 'date' },
          attachments: { type: 'array' },
          custom_fields: { type: 'object' },
        },
      },
    },
    handler: async (request, reply) => {
      const data = request.body;

      const legalCase = await fastify.prisma.legalCase.create({
        data: {
          ...data,
          created_by_user: request.user.email,
          created_by_id: request.user.id,
          created_by: request.user.email,
        },
      });

      return reply.code(201).send(legalCase);
    },
  });

  // Create compliance check
  fastify.post('/compliance', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Create a new compliance check',
      tags: ['Legal'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['property_id', 'check_type'],
        properties: {
          property_id: { type: 'string' },
          check_type: { type: 'string' },
          check_date: { type: 'string', format: 'date' },
          status: { type: 'string', default: 'pending' },
          notes: { type: 'string' },
          attachments: { type: 'array' },
          custom_fields: { type: 'object' },
        },
      },
    },
    handler: async (request, reply) => {
      const data = request.body;

      const check = await fastify.prisma.complianceCheck.create({
        data: {
          ...data,
          created_by_user: request.user.email,
          created_by_id: request.user.id,
          created_by: request.user.email,
        },
      });

      return reply.code(201).send(check);
    },
  });

  // Update legal case
  fastify.patch('/cases/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Update legal case by ID',
      tags: ['Legal'],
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
          title: { type: 'string' },
          description: { type: 'string' },
          case_number: { type: 'string' },
          status: { type: 'string' },
          filing_date: { type: 'string', format: 'date' },
          resolution_date: { type: 'string', format: 'date' },
          attachments: { type: 'array' },
          custom_fields: { type: 'object' },
        },
      },
    },
    handler: async (request, reply) => {
      const { id } = request.params;
      const data = request.body;

      const existing = await fastify.prisma.legalCase.findUnique({
        where: { id },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Legal case not found' });
      }

      if (existing.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      const legalCase = await fastify.prisma.legalCase.update({
        where: { id },
        data,
      });

      return legalCase;
    },
  });

  // Delete legal case
  fastify.delete('/cases/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Delete legal case by ID',
      tags: ['Legal'],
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

      const existing = await fastify.prisma.legalCase.findUnique({
        where: { id },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Legal case not found' });
      }

      if (existing.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      await fastify.prisma.legalCase.delete({
        where: { id },
      });

      return { message: 'Legal case deleted successfully' };
    },
  });
}
