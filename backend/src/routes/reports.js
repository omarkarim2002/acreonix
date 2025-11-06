export default async function reportRoutes(fastify, options) {
  // Get financial summary report
  fastify.get('/financial-summary', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get financial summary report with income/expense breakdown',
      tags: ['Reports'],
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          start_date: { type: 'string', format: 'date' },
          end_date: { type: 'string', format: 'date' },
          property_id: { type: 'string' },
        },
      },
    },
    handler: async (request, reply) => {
      const { start_date, end_date, property_id } = request.query;

      const where = {
        created_by_user: request.user.email,
        ...(property_id && { property_id }),
        ...(start_date && { date: { gte: new Date(start_date) } }),
        ...(end_date && { date: { lte: new Date(end_date) } }),
      };

      const transactions = await fastify.prisma.transaction.findMany({
        where,
        select: {
          type: true,
          category: true,
          amount: true,
          currency: true,
          date: true,
        },
      });

      // Calculate totals
      const income = transactions
        .filter((t) => t.type === 'income')
        .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);

      const expenses = transactions
        .filter((t) => t.type === 'expense')
        .reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);

      return {
        summary: {
          total_income: income.toFixed(2),
          total_expenses: expenses.toFixed(2),
          net_income: (income - expenses).toFixed(2),
          transaction_count: transactions.length,
        },
        breakdown: {
          income_by_category: this._groupByCategory(
            transactions.filter((t) => t.type === 'income')
          ),
          expenses_by_category: this._groupByCategory(
            transactions.filter((t) => t.type === 'expense')
          ),
        },
      };
    },
  });

  // Get occupancy report
  fastify.get('/occupancy', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get property occupancy report',
      tags: ['Reports'],
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          city: { type: 'string' },
          country: { type: 'string' },
        },
      },
    },
    handler: async (request, reply) => {
      const { city, country } = request.query;

      const where = {
        created_by_user: request.user.email,
        ...(city && { city }),
        ...(country && { country }),
      };

      const properties = await fastify.prisma.property.findMany({
        where,
        select: {
          id: true,
          name: true,
          status: true,
          monthly_rent: true,
          tenants: {
            where: { status: 'active' },
            select: { id: true, name: true },
          },
        },
      });

      const total = properties.length;
      const occupied = properties.filter((p) => p.status === 'occupied').length;
      const vacant = properties.filter((p) => p.status === 'vacant').length;

      return {
        summary: {
          total_properties: total,
          occupied_properties: occupied,
          vacant_properties: vacant,
          occupancy_rate: total > 0 ? ((occupied / total) * 100).toFixed(2) + '%' : '0%',
        },
        properties,
      };
    },
  });

  // Get maintenance report
  fastify.get('/maintenance', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get maintenance requests report',
      tags: ['Reports'],
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          start_date: { type: 'string', format: 'date' },
          end_date: { type: 'string', format: 'date' },
          property_id: { type: 'string' },
        },
      },
    },
    handler: async (request, reply) => {
      const { start_date, end_date, property_id } = request.query;

      const where = {
        created_by_user: request.user.email,
        ...(property_id && { property_id }),
        ...(start_date && { created_at: { gte: new Date(start_date) } }),
        ...(end_date && { created_at: { lte: new Date(end_date) } }),
      };

      const requests = await fastify.prisma.maintenanceRequest.findMany({
        where,
        include: {
          property: {
            select: { id: true, name: true },
          },
          vendor: {
            select: { id: true, name: true },
          },
        },
      });

      const byStatus = requests.reduce((acc, r) => {
        acc[r.status] = (acc[r.status] || 0) + 1;
        return acc;
      }, {});

      const byPriority = requests.reduce((acc, r) => {
        acc[r.priority] = (acc[r.priority] || 0) + 1;
        return acc;
      }, {});

      return {
        summary: {
          total_requests: requests.length,
          by_status: byStatus,
          by_priority: byPriority,
        },
        requests,
      };
    },
  });

  // Get lease expiry report
  fastify.get('/lease-expiry', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get leases expiring soon',
      tags: ['Reports'],
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          days: { type: 'integer', default: 30, description: 'Days until expiry' },
        },
      },
    },
    handler: async (request, reply) => {
      const { days = 30 } = request.query;

      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + days);

      const leases = await fastify.prisma.lease.findMany({
        where: {
          created_by_user: request.user.email,
          status: 'active',
          lease_end: {
            lte: futureDate,
            gte: new Date(),
          },
        },
        include: {
          property: {
            select: { id: true, name: true, address: true },
          },
          tenant: {
            select: { id: true, name: true, email: true, phone: true },
          },
        },
        orderBy: { lease_end: 'asc' },
      });

      return {
        summary: {
          total_expiring: leases.length,
          days_filter: days,
        },
        leases,
      };
    },
  });

  // Helper function for grouping by category
  reportRoutes._groupByCategory = function (transactions) {
    return transactions.reduce((acc, t) => {
      const category = t.category || 'uncategorized';
      if (!acc[category]) {
        acc[category] = { count: 0, total: 0 };
      }
      acc[category].count++;
      acc[category].total += parseFloat(t.amount || 0);
      acc[category].total = parseFloat(acc[category].total.toFixed(2));
      return acc;
    }, {});
  };
}
