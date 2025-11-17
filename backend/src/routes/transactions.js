export default async function transactionRoutes(fastify, options) {
  // Get all transactions
  fastify.get('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get all transactions with optional filters',
      tags: ['Transactions'],
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          property_id: { type: 'string' },
          tenant_id: { type: 'string' },
          lease_id: { type: 'string' },
          type: { type: 'string', enum: ['income', 'expense'] },
          status: { type: 'string', enum: ['pending', 'completed', 'cancelled'] },
          transaction_context: { type: 'string', enum: ['rental', 'sale'] },
          date_from: { type: 'string', format: 'date' },
          date_to: { type: 'string', format: 'date' },
          page: { type: 'integer', minimum: 1, default: 1 },
          limit: { type: 'integer', minimum: 1, maximum: 200, default: 50 },
        },
      },
    },
    handler: async (request, reply) => {
      const {
        property_id,
        tenant_id,
        lease_id,
        type,
        status,
        transaction_context,
        date_from,
        date_to,
        page = 1,
        limit = 50,
      } = request.query;

      const where = {
        created_by_user: request.user.email,
        ...(property_id && { property_id }),
        ...(tenant_id && { tenant_id }),
        ...(lease_id && { lease_id }),
        ...(type && { type }),
        ...(status && { status }),
        ...(transaction_context && { transaction_context }),
        ...(date_from && { date: { gte: new Date(date_from) } }),
        ...(date_to && { date: { lte: new Date(date_to) } }),
      };

      const [transactions, total] = await Promise.all([
        fastify.prisma.transaction.findMany({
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
            lease: {
              select: { id: true, rent_amount: true },
            },
          },
          orderBy: { date: 'desc' },
        }),
        fastify.prisma.transaction.count({ where }),
      ]);

      return {
        data: transactions,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    },
  });

  // Get transaction by ID
  fastify.get('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get transaction by ID',
      tags: ['Transactions'],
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

      const transaction = await fastify.prisma.transaction.findUnique({
        where: { id },
        include: {
          property: true,
          tenant: true,
          lease: true,
          sale_property: true,
        },
      });

      if (!transaction) {
        return reply.code(404).send({ error: 'Transaction not found' });
      }

      if (transaction.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      return transaction;
    },
  });

  // Create transaction
  fastify.post('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Create a new transaction',
      tags: ['Transactions'],
         source_lease_id: { type: 'string' },
      body: {
        type: 'object',
        required: ['type', 'category', 'amount', 'date'],
        properties: {
          property_id: { type: 'string' },
          tenant_id: { type: 'string' },
          lease_id: { type: 'string' },
          sale_property_id: { type: 'string' },
          transaction_context: { type: 'string', default: 'rental' },
          type: { type: 'string', enum: ['income', 'expense'] },
          category: { type: 'string' },
          amount: { type: 'string' },
          currency: { type: 'string', default: 'USD' },
          date: { type: 'string', format: 'date' },
          payment_method: { type: 'string' },
          status: { type: 'string', default: 'pending' },
          description: { type: 'string' },
          vat_rate: { type: 'string' },
          has_management_fee: { type: 'boolean', default: false },
          attachments: { type: 'array' },
          custom_fields: { type: 'object' },
        },
      },
    },
    handler: async (request, reply) => {
      const data = request.body;

      // Convert date string to ISO DateTime if needed
      const transactionData = {
        ...data,
        date: data.date ? new Date(data.date).toISOString() : new Date().toISOString(),
        created_by_user: request.user.email,
        created_by: request.user.email,
      };

      // Filter out empty string values for optional foreign keys
      if (transactionData.property_id === '') delete transactionData.property_id;
      if (transactionData.tenant_id === '') delete transactionData.tenant_id;
      if (transactionData.lease_id === '') delete transactionData.lease_id;
      if (transactionData.sale_property_id === '') delete transactionData.sale_property_id;
      if (transactionData.finance_account_id === '') delete transactionData.finance_account_id;
      if (transactionData.source_lease_id === '') delete transactionData.source_lease_id;

      // Convert empty strings to null for optional fields
      if (transactionData.cheque_due_date === '') delete transactionData.cheque_due_date;
      if (transactionData.reference_number === '') transactionData.reference_number = null;
      if (transactionData.notes === '') transactionData.notes = null;

      const transaction = await fastify.prisma.transaction.create({
        data: transactionData,
      });

      return reply.code(201).send(transaction);
    },
  });

  // Update transaction
  fastify.patch('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Update transaction by ID',
      tags: ['Transactions'],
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
          type: { type: 'string', enum: ['income', 'expense'] },
          category: { type: 'string' },
          amount: { type: 'string' },
          currency: { type: 'string' },
          date: { type: 'string', format: 'date' },
          payment_method: { type: 'string' },
          status: { type: 'string' },
          description: { type: 'string' },
          vat_rate: { type: 'string' },
          has_management_fee: { type: 'boolean' },
          attachments: { type: 'array' },
          custom_fields: { type: 'object' },
        },
      },
    },
    handler: async (request, reply) => {
      const { id } = request.params;
      const data = request.body;

      const existing = await fastify.prisma.transaction.findUnique({
        where: { id },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Transaction not found' });
      }

      if (existing.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      // Convert date string to ISO DateTime if provided
      const updateData = { ...data };
      if (updateData.date) {
        updateData.date = new Date(updateData.date).toISOString();
      }
      if (updateData.cheque_due_date && updateData.cheque_due_date !== '') {
        updateData.cheque_due_date = new Date(updateData.cheque_due_date).toISOString();
      }

      // Filter out empty string values for optional foreign keys
      if (updateData.property_id === '') updateData.property_id = null;
      if (updateData.tenant_id === '') updateData.tenant_id = null;
      if (updateData.lease_id === '') updateData.lease_id = null;
      if (updateData.sale_property_id === '') updateData.sale_property_id = null;
      if (updateData.finance_account_id === '') updateData.finance_account_id = null;

      // Remove empty string date fields
      if (updateData.cheque_due_date === '') delete updateData.cheque_due_date;
      if (updateData.payment_method === '') delete updateData.payment_method;
      
      // Remove fields that shouldn't be updated
      delete updateData.property;
      delete updateData.tenant;
      delete updateData.lease;
      delete updateData.created_at;
      delete updateData.updated_at;
      delete updateData.created_by;
      delete updateData.created_by_user;
      delete updateData.id;

      const transaction = await fastify.prisma.transaction.update({
        where: { id },
        data: updateData,
      });

      return transaction;
    },
  });

  // Delete transaction
  fastify.delete('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Delete transaction by ID',
      tags: ['Transactions'],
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

      const existing = await fastify.prisma.transaction.findUnique({
        where: { id },
      });

      if (!existing) {
        return reply.code(404).send({ error: 'Transaction not found' });
      }

      if (existing.created_by_user !== request.user.email) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      await fastify.prisma.transaction.delete({
        where: { id },
      });

      return { message: 'Transaction deleted successfully' };
    },
  });
}
