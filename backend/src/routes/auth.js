import bcrypt from 'bcryptjs';

export default async function authRoutes(fastify, options) {
  // Register (Sign Up)
  fastify.post('/register', {
    schema: {
      description: 'Register a new user',
      tags: ['Auth'],
      body: {
        type: 'object',
        required: ['email', 'password', 'full_name'],
        properties: {
          email: { type: 'string', format: 'email' },
          password: { type: 'string', minLength: 8 },
          full_name: { type: 'string' },
        },
      },
      response: {
        201: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            email: { type: 'string' },
            full_name: { type: 'string' },
            token: { type: 'string' },
          },
        },
      },
    },
    handler: async (request, reply) => {
      const { email, password, full_name } = request.body;

      // Check if user exists
      const existingUser = await fastify.prisma.user.findUnique({
        where: { email },
      });

      if (existingUser) {
        return reply.code(409).send({ error: 'Email already registered' });
      }

      // Hash password
      const password_hash = await bcrypt.hash(password, 10);

      // Create user
      const user = await fastify.prisma.user.create({
        data: {
          email,
          password_hash,
          full_name,
          role: 'user',
        },
        select: {
          id: true,
          email: true,
          full_name: true,
          role: true,
        },
      });

      // Generate token
      const token = fastify.jwt.sign({
        id: user.id,
        email: user.email,
        role: user.role,
      });

      return reply.code(201).send({
        ...user,
        token,
      });
    },
  });

  // Login
  fastify.post('/login', {
    schema: {
      description: 'Login with email and password',
      tags: ['Auth'],
      body: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email' },
          password: { type: 'string' },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            email: { type: 'string' },
            full_name: { type: 'string' },
            role: { type: 'string' },
            token: { type: 'string' },
          },
        },
      },
    },
    handler: async (request, reply) => {
      const { email, password } = request.body;

      // Find user
      const user = await fastify.prisma.user.findUnique({
        where: { email },
      });

      if (!user || !user.password_hash) {
        return reply.code(401).send({ error: 'Invalid credentials' });
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password_hash);

      if (!isValidPassword) {
        return reply.code(401).send({ error: 'Invalid credentials' });
      }

      if (!user.is_active) {
        return reply.code(403).send({ error: 'Account is inactive' });
      }

      // Generate token
      const token = fastify.jwt.sign({
        id: user.id,
        email: user.email,
        role: user.role,
      });

      return {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
        token,
      };
    },
  });

  // Get current user (Me)
  fastify.get('/me', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Get current authenticated user',
      tags: ['Auth'],
      security: [{ bearerAuth: [] }],
      response: {
        200: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            email: { type: 'string' },
            full_name: { type: 'string' },
            role: { type: 'string' },
            is_active: { type: 'boolean' },
            created_at: { type: 'string' },
          },
        },
      },
    },
    handler: async (request, reply) => {
      const user = await fastify.prisma.user.findUnique({
        where: { id: request.user.id },
        select: {
          id: true,
          email: true,
          full_name: true,
          role: true,
          is_active: true,
          created_at: true,
        },
      });

      if (!user) {
        return reply.code(404).send({ error: 'User not found' });
      }

      return user;
    },
  });

  // Update current user
  fastify.patch('/me', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Update current user profile',
      tags: ['Auth'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        properties: {
          full_name: { type: 'string' },
          email: { type: 'string', format: 'email' },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            email: { type: 'string' },
            full_name: { type: 'string' },
          },
        },
      },
    },
    handler: async (request, reply) => {
      const { full_name, email } = request.body;

      const user = await fastify.prisma.user.update({
        where: { id: request.user.id },
        data: {
          ...(full_name && { full_name }),
          ...(email && { email }),
        },
        select: {
          id: true,
          email: true,
          full_name: true,
        },
      });

      return user;
    },
  });

  // Change password
  fastify.post('/change-password', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Change user password',
      tags: ['Auth'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['current_password', 'new_password'],
        properties: {
          current_password: { type: 'string' },
          new_password: { type: 'string', minLength: 8 },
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
      const { current_password, new_password } = request.body;

      // Get user
      const user = await fastify.prisma.user.findUnique({
        where: { id: request.user.id },
      });

      if (!user || !user.password_hash) {
        return reply.code(404).send({ error: 'User not found' });
      }

      // Verify current password
      const isValid = await bcrypt.compare(current_password, user.password_hash);

      if (!isValid) {
        return reply.code(401).send({ error: 'Current password is incorrect' });
      }

      // Hash new password
      const new_password_hash = await bcrypt.hash(new_password, 10);

      // Update password
      await fastify.prisma.user.update({
        where: { id: request.user.id },
        data: { password_hash: new_password_hash },
      });

      return { message: 'Password changed successfully' };
    },
  });

  // Logout (client-side - just invalidate token)
  fastify.post('/logout', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Logout (client should discard token)',
      tags: ['Auth'],
      security: [{ bearerAuth: [] }],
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
      return { message: 'Logged out successfully' };
    },
  });
}
