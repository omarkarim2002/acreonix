export default async function managementCompanyRoutes(fastify, options) {
  // Get all management companies
  fastify.get('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get all management companies with optional filters',
      tags: ['Management Companies'],
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          search: { type: 'string' },
          is_active: { type: 'boolean' },
          page: { type: 'integer', minimum: 1, default: 1 },
          limit: { type: 'integer', minimum: 1, maximum: 200, default: 50 },
        },
      },
    },
    handler: async (request, reply) => {
      const { search, is_active, page = 1, limit = 50 } = request.query;

      const where = {
        created_by_user: request.user.email,
        ...(is_active !== undefined && { is_active }),
        ...(search && {
          OR: [
            { company_name: { contains: search, mode: 'insensitive' } },
            { contact_email: { contains: search, mode: 'insensitive' } },
            { contact_phone: { contains: search, mode: 'insensitive' } },
          ],
        }),
      };

      const [companies, total] = await Promise.all([
        fastify.prisma.managementCompany.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          include: {
            property_managers: {
              select: { id: true, name: true, email: true, phone: true },
            },
            properties: {
              select: { id: true, name: true, address: true },
            },
          },
          orderBy: { created_at: 'desc' },
        }),
        fastify.prisma.managementCompany.count({ where }),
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
      description: 'Get management company by ID',
      tags: ['Management Companies'],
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

      const company = await fastify.prisma.managementCompany.findUnique({
        where: { id },
        include: {
          property_managers: true,
          properties: true,
        },
      });

      if (!company) {
        return reply.code(404).send({ error: 'Management company not found' });
      }

      if (company.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      return company;
    },
  });

  // Create company
  fastify.post('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Create a new management company',
      tags: ['Management Companies'],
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
          website: { type: 'string' },
          description: { type: 'string' },
          is_active: { type: 'boolean' },
          attachments: { type: 'array' },
          custom_fields: { type: 'object' },
        },
      },
    },
    handler: async (request, reply) => {
      const data = request.body;

      const company = await fastify.prisma.managementCompany.create({
        data: {
          ...data,
          created_by_user: request.user.email,
          created_by: request.user.email,
        },
      });

      return reply.code(201).send(company);
    },
  });

  // Update company
  fastify.patch('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Update management company by ID',
      tags: ['Management Companies'],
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
          website: { type: 'string' },
          description: { type: 'string' },
          is_active: { type: 'boolean' },
          attachments: { type: 'array' },
          custom_fields: { type: 'object' },
        },
      },
    },
    handler: async (request, reply) => {
      const { id } = request.params;
      const data = request.body;

      const existing = await fastify.prisma.managementCompany.findUnique({
        where: { id },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Management company not found' });
      }

      if (existing.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      const company = await fastify.prisma.managementCompany.update({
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
      description: 'Delete management company by ID',
      tags: ['Management Companies'],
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

      const existing = await fastify.prisma.managementCompany.findUnique({
        where: { id },
        include: { property_managers: true, properties: true },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Management company not found' });
      }

      if (existing.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      if (existing.property_managers.length > 0 || existing.properties.length > 0) {
        return reply.code(400).send({
          error: 'Cannot delete company with associated managers or properties',
        });
      }

      await fastify.prisma.managementCompany.delete({
        where: { id },
      });

      return { message: 'Management company deleted successfully' };
    },
  });
}
