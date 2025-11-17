export default async function propertyShareRoutes(fastify, options) {
  // Get all property shares
  fastify.get('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get all property shares for current user (shared by or shared with)',
      tags: ['Property Shares'],
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          property_id: { type: 'string' },
          shared_by_email: { type: 'string' },
          shared_with_email: { type: 'string' },
          status: { type: 'string' },
          page: { type: 'integer', minimum: 1, default: 1 },
          limit: { type: 'integer', minimum: 1, maximum: 200, default: 50 },
        },
      },
    },
    handler: async (request, reply) => {
      const { property_id, shared_by_email, shared_with_email, status, page = 1, limit = 50 } = request.query;
      const userEmail = request.user.email;

      const where = {
        OR: [
          { shared_by_email: userEmail },
          { shared_with_email: userEmail },
        ],
        ...(property_id && { property_id }),
        ...(shared_by_email && { shared_by_email }),
        ...(shared_with_email && { shared_with_email }),
        ...(status && { status }),
      };

      const [shares, total] = await Promise.all([
        fastify.prisma.propertyShare.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          include: {
            property: {
              select: { id: true, name: true, address: true, status: true },
            },
          },
          orderBy: { created_at: 'desc' },
        }),
        fastify.prisma.propertyShare.count({ where }),
      ]);

      return {
        data: shares,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    },
  });

  // Get share by ID
  fastify.get('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get property share by ID',
      tags: ['Property Shares'],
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
      const userEmail = request.user.email;

      const share = await fastify.prisma.propertyShare.findUnique({
        where: { id },
        include: {
          property: true,
        },
      });

      if (!share) {
        return reply.code(404).send({ error: 'Property share not found' });
      }

      // Only accessible by sharer or sharee
      if (share.shared_by_email !== userEmail && share.shared_with_email !== userEmail) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      return share;
    },
  });

  // Create share
  fastify.post('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Share a property with another user',
      tags: ['Property Shares'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['property_id', 'property_name', 'shared_with_email'],
        properties: {
          property_id: { type: 'string' },
          property_name: { type: 'string' },
          shared_with_email: { type: 'string', format: 'email' },
          permission_level: { type: 'string', enum: ['view', 'edit', 'full'] },
          share_past_transactions: { type: 'boolean' },
        },
      },
    },
    handler: async (request, reply) => {
      const data = request.body;
      const userEmail = request.user.email;

      // Verify user owns the property
      const property = await fastify.prisma.property.findUnique({
        where: { id: data.property_id },
      });

      if (!property) {
        return reply.code(404).send({ error: 'Property not found' });
      }

      if (property.created_by_user !== userEmail) {
        return reply.code(403).send({ error: 'You can only share properties you own' });
      }

      // Check if already shared
      const existingShare = await fastify.prisma.propertyShare.findFirst({
        where: {
          property_id: data.property_id,
          shared_with_email: data.shared_with_email,
        },
      });

      if (existingShare) {
        return reply.code(400).send({ error: 'Property already shared with this user' });
      }

      const share = await fastify.prisma.propertyShare.create({
        data: {
          ...data,
          shared_by_email: userEmail,
          shared_by_name: request.user.name || userEmail,
          shared_date: new Date(),
          created_by: userEmail,
        },
      });

      return reply.code(201).send(share);
    },
  });

  // Update share
  fastify.patch('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Update property share (permission level or status)',
      tags: ['Property Shares'],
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
          status: { type: 'string', enum: ['pending', 'accepted', 'declined'] },
          permission_level: { type: 'string', enum: ['view', 'edit', 'full'] },
          share_past_transactions: { type: 'boolean' },
        },
      },
    },
    handler: async (request, reply) => {
      const { id } = request.params;
      const data = request.body;
      const userEmail = request.user.email;

      const existing = await fastify.prisma.propertyShare.findUnique({
        where: { id },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Property share not found' });
      }

      // Status can be updated by the person receiving the share
      // Permission level can be updated by the person sharing
      if (data.status && existing.shared_with_email !== userEmail) {
        return reply.code(403).send({ error: 'Only the recipient can update share status' });
      }

      if ((data.permission_level || data.share_past_transactions !== undefined) && 
          existing.shared_by_email !== userEmail) {
        return reply.code(403).send({ error: 'Only the owner can update permissions' });
      }

      const share = await fastify.prisma.propertyShare.update({
        where: { id },
        data,
      });

      return share;
    },
  });

  // Delete share
  fastify.delete('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Delete property share (revoke access)',
      tags: ['Property Shares'],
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
      const userEmail = request.user.email;

      const existing = await fastify.prisma.propertyShare.findUnique({
        where: { id },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Property share not found' });
      }

      // Only the person who shared can revoke
      if (existing.shared_by_email !== userEmail) {
        return reply.code(403).send({ error: 'Only the owner can revoke share access' });
      }

      await fastify.prisma.propertyShare.delete({
        where: { id },
      });

      return { message: 'Property share deleted successfully' };
    },
  });
}
