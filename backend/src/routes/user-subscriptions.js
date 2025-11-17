export default async function userSubscriptionRoutes(fastify) {
  // Get all user subscriptions (admin only)
  fastify.get('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get all user subscriptions (admin)',
      tags: ['User Subscriptions'],
      security: [{ bearerAuth: [] }],
    },
    handler: async () => {
      // TODO: Add admin role check
      // For now, allow any authenticated user
      
      const subscriptions = await fastify.prisma.userSubscription.findMany({
        orderBy: { created_at: 'desc' },
      });

      return { data: subscriptions };
    },
  });

  // Get current user's subscription
  fastify.get('/me', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get current user subscription',
      tags: ['User Subscriptions'],
      security: [{ bearerAuth: [] }],
    },
    handler: async (request) => {
      const subscription = await fastify.prisma.userSubscription.findUnique({
        where: { user_email: request.user.email },
      });

      if (!subscription) {
        // Return default free subscription if not found
        return {
          user_email: request.user.email,
          subscription_tier: 'free',
          subscription_status: 'trial',
          properties_limit: 5,
          tenants_limit: 10,
          has_financial_access: false,
          has_analytics_access: false,
          has_api_access: false,
          is_admin: false,
        };
      }

      return subscription;
    },
  });

  // Create or update user subscription
  fastify.post('/', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Create user subscription',
      tags: ['User Subscriptions'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['user_email'],
        properties: {
          user_email: { type: 'string', format: 'email' },
          subscription_tier: { type: 'string', enum: ['free', 'basic', 'pro', 'enterprise'] },
          subscription_status: { type: 'string', enum: ['trial', 'active', 'inactive', 'cancelled'] },
          properties_limit: { type: 'integer' },
          tenants_limit: { type: 'integer' },
          has_financial_access: { type: 'boolean' },
          has_analytics_access: { type: 'boolean' },
          has_api_access: { type: 'boolean' },
          is_admin: { type: 'boolean' },
          trial_end_date: { type: 'string', format: 'date-time' },
          billing_cycle_start: { type: 'string', format: 'date-time' },
          billing_cycle_end: { type: 'string', format: 'date-time' },
        },
      },
    },
    handler: async (request, reply) => {
      // TODO: Add admin role check for managing other users' subscriptions
      const data = request.body;

      const subscription = await fastify.prisma.userSubscription.create({
        data,
      });

      return reply.code(201).send(subscription);
    },
  });

  // Update user subscription
  fastify.patch('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Update user subscription by ID',
      tags: ['User Subscriptions'],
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
          subscription_tier: { type: 'string', enum: ['free', 'basic', 'pro', 'enterprise'] },
          subscription_status: { type: 'string', enum: ['trial', 'active', 'inactive', 'cancelled'] },
          properties_limit: { type: 'integer' },
          tenants_limit: { type: 'integer' },
          has_financial_access: { type: 'boolean' },
          has_analytics_access: { type: 'boolean' },
          has_api_access: { type: 'boolean' },
          is_admin: { type: 'boolean' },
          trial_end_date: { type: 'string', format: 'date-time' },
          billing_cycle_start: { type: 'string', format: 'date-time' },
          billing_cycle_end: { type: 'string', format: 'date-time' },
        },
      },
    },
    handler: async (request) => {
      // TODO: Add admin role check
      const { id } = request.params;
      const data = request.body;

      const subscription = await fastify.prisma.userSubscription.update({
        where: { id },
        data,
      });

      return subscription;
    },
  });

  // Delete user subscription
  fastify.delete('/:id', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Delete user subscription by ID',
      tags: ['User Subscriptions'],
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        required: ['id'],
        properties: {
          id: { type: 'string' },
        },
      },
    },
    handler: async (request) => {
      // TODO: Add admin role check
      const { id } = request.params;

      await fastify.prisma.userSubscription.delete({
        where: { id },
      });

      return { message: 'User subscription deleted successfully' };
    },
  });
}
