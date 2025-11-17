export default async function managementFeeRoutes(fastify) {
  // Get all management fees
  fastify.get('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get all management fees with optional filters',
      tags: ['Management Fees'],
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          property_id: { type: 'string' },
          property_manager_id: { type: 'string' },
          fee_type: { type: 'string', enum: ['percentage', 'fixed'] },
          is_active: { type: 'boolean' },
          page: { type: 'integer', minimum: 1, default: 1 },
          limit: { type: 'integer', minimum: 1, maximum: 200, default: 50 },
        },
      },
    },
    handler: async (request) => {
      const {
        property_id,
        property_manager_id,
        fee_type,
        is_active,
        page = 1,
        limit = 50,
      } = request.query;

      const where = {
        created_by_user: request.user.email,
        ...(property_id && { property_id }),
        ...(property_manager_id && { property_manager_id }),
        ...(fee_type && { fee_type }),
        ...(is_active !== undefined && { is_active: is_active === 'true' || is_active === true }),
      };

      const [fees, total] = await Promise.all([
        fastify.prisma.managementFee.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          include: {
            property: {
              select: { id: true, name: true, address: true },
            },
            property_manager: {
              select: { id: true, name: true, email: true },
            },
          },
          orderBy: { created_at: 'desc' },
        }),
        fastify.prisma.managementFee.count({ where }),
      ]);

      return {
        data: fees,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    },
  });

  // Get management fee by ID
  fastify.get('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get management fee by ID',
      tags: ['Management Fees'],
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

      const fee = await fastify.prisma.managementFee.findUnique({
        where: { id },
        include: {
          property: true,
          property_manager: true,
        },
      });

      if (!fee) {
        return reply.code(404).send({ error: 'Management fee not found' });
      }

      if (fee.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      return fee;
    },
  });

  // Create management fee
  fastify.post('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Create a new management fee',
      tags: ['Management Fees'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['property_id', 'fee_type'],
        properties: {
          property_id: { type: 'string' },
          property_manager_id: { type: 'string' },
          fee_type: { type: 'string', enum: ['percentage', 'fixed'] },
          fee_percentage: { type: 'number' },
          fixed_amount: { type: 'number' },
          currency: { type: 'string', default: 'USD' },
          vat_rate: { type: 'number' },
          billing_frequency: { type: 'string', enum: ['monthly', 'quarterly', 'annually'], default: 'monthly' },
          effective_date: { type: 'string', format: 'date-time' },
          end_date: { type: 'string', format: 'date-time' },
          description: { type: 'string' },
          notes: { type: 'string' },
          is_active: { type: 'boolean', default: true },
        },
      },
    },
    handler: async (request, reply) => {
      const data = request.body;

      // Validate fee values
      if (data.fee_type === 'percentage' && !data.fee_percentage) {
        return reply.code(400).send({ error: 'fee_percentage is required for percentage fee_type' });
      }
      if (data.fee_type === 'fixed' && !data.fixed_amount) {
        return reply.code(400).send({ error: 'fixed_amount is required for fixed fee_type' });
      }

      // Verify property exists and user has access
      const property = await fastify.prisma.property.findUnique({
        where: { id: data.property_id },
      });

      if (!property || property.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Property not found or access denied' });
      }

      const fee = await fastify.prisma.managementFee.create({
        data: {
          ...data,
          created_by_user: request.user.email,
          created_by: request.user.email,
        },
        include: {
          property: {
            select: { id: true, name: true },
          },
          property_manager: {
            select: { id: true, name: true },
          },
        },
      });

      return reply.code(201).send(fee);
    },
  });

  // Update management fee
  fastify.patch('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Update management fee by ID',
      tags: ['Management Fees'],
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
          property_manager_id: { type: 'string' },
          fee_type: { type: 'string', enum: ['percentage', 'fixed'] },
          fee_percentage: { type: 'number' },
          fixed_amount: { type: 'number' },
          currency: { type: 'string' },
          vat_rate: { type: 'number' },
          billing_frequency: { type: 'string', enum: ['monthly', 'quarterly', 'annually'] },
          effective_date: { type: 'string', format: 'date-time' },
          end_date: { type: 'string', format: 'date-time' },
          description: { type: 'string' },
          notes: { type: 'string' },
          is_active: { type: 'boolean' },
        },
      },
    },
    handler: async (request, reply) => {
      const { id } = request.params;
      const data = request.body;

      const existing = await fastify.prisma.managementFee.findUnique({
        where: { id },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Management fee not found' });
      }

      if (existing.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      const fee = await fastify.prisma.managementFee.update({
        where: { id },
        data,
        include: {
          property: {
            select: { id: true, name: true },
          },
          property_manager: {
            select: { id: true, name: true },
          },
        },
      });

      return fee;
    },
  });

  // Delete management fee
  fastify.delete('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Delete management fee by ID',
      tags: ['Management Fees'],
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

      const existing = await fastify.prisma.managementFee.findUnique({
        where: { id },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Management fee not found' });
      }

      if (existing.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      await fastify.prisma.managementFee.delete({
        where: { id },
      });

      return { message: 'Management fee deleted successfully' };
    },
  });
}
