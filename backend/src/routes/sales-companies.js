export default async function salesCompanyRoutes(fastify, options) {
  // Get all sales companies
  fastify.get('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get all sales companies',
      tags: ['Sales Companies'],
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
        ...(search && {
          OR: [
            { company_name: { contains: search, mode: 'insensitive' } },
            { contact_email: { contains: search, mode: 'insensitive' } },
            { contact_phone: { contains: search, mode: 'insensitive' } },
          ],
        }),
      };

      const [companies, total] = await Promise.all([
        fastify.prisma.salesCompany.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          include: {
            managers: {
              select: { id: true, name: true, email: true, phone: true },
            },
          },
          orderBy: { created_at: 'desc' },
        }),
        fastify.prisma.salesCompany.count({ where }),
      ]);

      return {
        data: companies,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    },
  });

  // Get company by ID
  fastify.get('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get sales company by ID',
      tags: ['Sales Companies'],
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

      const company = await fastify.prisma.salesCompany.findUnique({
        where: { id },
        include: {
          managers: true,
        },
      });

      if (!company) {
        return reply.code(404).send({ error: 'Sales company not found' });
      }

      return company;
    },
  });

  // Create company
  fastify.post('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Create a new sales company',
      tags: ['Sales Companies'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['company_name'],
        properties: {
          company_name: { type: 'string' },
          contact_email: { type: 'string' },
          contact_phone: { type: 'string' },
          address: { type: 'string' },
          license_number: { type: 'string' },
        },
      },
    },
    handler: async (request, reply) => {
      const { website, description, ...data } = request.body;

      const company = await fastify.prisma.salesCompany.create({
        data,
      });

      return reply.code(201).send(company);
    },
  });

  // Update company
  fastify.patch('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Update sales company by ID',
      tags: ['Sales Companies'],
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
          company_name: { type: 'string' },
          contact_email: { type: 'string' },
          contact_phone: { type: 'string' },
          address: { type: 'string' },
          license_number: { type: 'string' },
        },
      },
    },
    handler: async (request, reply) => {
      const { id } = request.params;
      const { website, description, ...data } = request.body;

      const existing = await fastify.prisma.salesCompany.findUnique({
        where: { id },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Sales company not found' });
      }

      const company = await fastify.prisma.salesCompany.update({
        where: { id },
        data,
      });

      return company;
    },
  });

  // Delete company
  fastify.delete('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Delete sales company by ID',
      tags: ['Sales Companies'],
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

      const existing = await fastify.prisma.salesCompany.findUnique({
        where: { id },
        include: { managers: true },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Sales company not found' });
      }

      if (existing.managers.length > 0) {
        return reply.code(400).send({
          error: 'Cannot delete company with associated managers',
        });
      }

      await fastify.prisma.salesCompany.delete({
        where: { id },
      });

      return { message: 'Sales company deleted successfully' };
    },
  });
}
