import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import { config } from 'dotenv';
import { PrismaClient } from '@prisma/client';

// Import routes
import authRoutes from './routes/auth.js';
import propertyRoutes from './routes/properties.js';
import tenantRoutes from './routes/tenants.js';
import leaseRoutes from './routes/leases.js';
import transactionRoutes from './routes/transactions.js';
import ownerRoutes from './routes/owners.js';
import managerRoutes from './routes/managers.js';
import buildingRoutes from './routes/buildings.js';
import maintenanceRoutes from './routes/maintenance.js';
import vendorRoutes from './routes/vendors.js';
import salePropertyRoutes from './routes/sale-properties.js';
import salesManagerRoutes from './routes/sales-managers.js';
import financeRoutes from './routes/finance.js';
import messageRoutes from './routes/messages.js';
import legalRoutes from './routes/legal.js';
import businessRoutes from './routes/business.js';
import reportRoutes from './routes/reports.js';

config();

const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

const fastify = Fastify({
  logger: {
    level: process.env.NODE_ENV === 'development' ? 'info' : 'error',
  },
  trustProxy: true,
});

// Register plugins
await fastify.register(cors, {
  origin: process.env.CORS_ORIGIN?.split(',') || '*',
  credentials: true,
});

await fastify.register(jwt, {
  secret: process.env.JWT_SECRET || 'your-super-secret-jwt-key',
});

// Swagger documentation
await fastify.register(swagger, {
  openapi: {
    openapi: '3.0.0',
    info: {
      title: 'Acreonix Property Management API',
      description: 'Backend API for Acreonix Property Management System',
      version: '1.0.0',
      contact: {
        name: 'Binary Mind Technologies',
        email: 'portal@binarymindtechnologies.com',
        url: 'https://binarymindtechnologies.com',
      },
    },
    servers: [
      {
        url: 'http://localhost:3001',
        description: 'Development server',
      },
      {
        url: 'https://api.acreonix.com',
        description: 'Production server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    tags: [
      { name: 'Auth', description: 'Authentication endpoints' },
      { name: 'Properties', description: 'Property management' },
      { name: 'Tenants', description: 'Tenant management' },
      { name: 'Leases', description: 'Lease management' },
      { name: 'Transactions', description: 'Financial transactions' },
      { name: 'Owners', description: 'Property owners' },
      { name: 'Managers', description: 'Property managers' },
      { name: 'Buildings', description: 'Building management' },
      { name: 'Maintenance', description: 'Maintenance requests' },
      { name: 'Vendors', description: 'Vendor management' },
      { name: 'Sales', description: 'Property sales' },
      { name: 'Finance', description: 'Finance accounts' },
      { name: 'Messages', description: 'Messaging system' },
      { name: 'Legal', description: 'Legal & compliance' },
      { name: 'Business', description: 'Business accounts' },
      { name: 'Reports', description: 'Reports & analytics' },
    ],
  },
});

await fastify.register(swaggerUi, {
  routePrefix: '/docs',
  uiConfig: {
    docExpansion: 'list',
    deepLinking: true,
  },
  staticCSP: true,
  transformStaticCSP: (header) => header,
});

// Make Prisma available in routes
fastify.decorate('prisma', prisma);

// JWT verification decorator
fastify.decorate('authenticate', async function (request, reply) {
  try {
    await request.jwtVerify();
  } catch (err) {
    reply.code(401).send({ error: 'Unauthorized' });
  }
});

// Health check
fastify.get('/health', {
  schema: {
    description: 'Health check endpoint',
    tags: ['System'],
    response: {
      200: {
        type: 'object',
        properties: {
          status: { type: 'string' },
          timestamp: { type: 'string' },
          uptime: { type: 'number' },
        },
      },
    },
  },
  handler: async (request, reply) => {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    };
  },
});

// Register routes
await fastify.register(authRoutes, { prefix: '/api/auth' });
await fastify.register(propertyRoutes, { prefix: '/api/properties' });
await fastify.register(tenantRoutes, { prefix: '/api/tenants' });
await fastify.register(leaseRoutes, { prefix: '/api/leases' });
await fastify.register(transactionRoutes, { prefix: '/api/transactions' });
await fastify.register(ownerRoutes, { prefix: '/api/owners' });
await fastify.register(managerRoutes, { prefix: '/api/managers' });
await fastify.register(buildingRoutes, { prefix: '/api/buildings' });
await fastify.register(maintenanceRoutes, { prefix: '/api/maintenance' });
await fastify.register(vendorRoutes, { prefix: '/api/vendors' });
await fastify.register(salePropertyRoutes, { prefix: '/api/sale-properties' });
await fastify.register(salesManagerRoutes, { prefix: '/api/sales-managers' });
await fastify.register(financeRoutes, { prefix: '/api/finance' });
await fastify.register(messageRoutes, { prefix: '/api/messages' });
await fastify.register(legalRoutes, { prefix: '/api/legal' });
await fastify.register(businessRoutes, { prefix: '/api/business' });
await fastify.register(reportRoutes, { prefix: '/api/reports' });

// Error handler
fastify.setErrorHandler((error, request, reply) => {
  fastify.log.error(error);
  
  const statusCode = error.statusCode || 500;
  const message = error.message || 'Internal Server Error';
  
  reply.code(statusCode).send({
    error: message,
    statusCode,
    timestamp: new Date().toISOString(),
  });
});

// Graceful shutdown
const closeGracefully = async (signal) => {
  fastify.log.info(`Received signal ${signal}, closing gracefully`);
  await prisma.$disconnect();
  await fastify.close();
  process.exit(0);
};

process.on('SIGINT', closeGracefully);
process.on('SIGTERM', closeGracefully);

// Start server
const start = async () => {
  try {
    const port = parseInt(process.env.PORT || '3001', 10);
    const host = process.env.HOST || '0.0.0.0';
    
    await fastify.listen({ port, host });
    
    console.log('\n🚀 Server started successfully!');
    console.log(`📝 API Documentation: http://localhost:${port}/docs`);
    console.log(`🏥 Health Check: http://localhost:${port}/health`);
    console.log(`🌐 Server running on: http://localhost:${port}`);
  } catch (err) {
    fastify.log.error(err);
    await prisma.$disconnect();
    process.exit(1);
  }
};

start();
