import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default async function integrationRoutes(fastify) {
  // Ensure uploads directory exists
  const uploadsDir = path.join(__dirname, '../../uploads');
  try {
    await fs.mkdir(uploadsDir, { recursive: true });
  } catch (error) {
    fastify.log.error('Failed to create uploads directory:', error);
  }

  // Core.UploadFile - Upload files to public storage
  fastify.post('/Core/UploadFile', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Upload a file to public storage',
      tags: ['Integrations'],
      security: [{ bearerAuth: [] }],
      consumes: ['multipart/form-data'],
    },
    handler: async (request, reply) => {
      try {
        const data = await request.file();
        
        if (!data) {
          fastify.log.error('No file in request');
          return reply.code(400).send({ error: 'No file uploaded' });
        }

        // Generate unique filename
        const fileExt = path.extname(data.filename);
        const uniqueId = crypto.randomBytes(16).toString('hex');
        const filename = `${Date.now()}-${uniqueId}${fileExt}`;
        const filePath = path.join(uploadsDir, filename);

        // Save file to disk
        const buffer = await data.toBuffer();
        await fs.writeFile(filePath, buffer);

        // Return public URL (in production, this would be S3/CloudFlare URL)
        const backendUrl = fastify.config.BACKEND_URL || 'http://localhost:3001';
        const file_url = `${backendUrl}/uploads/${filename}`;

        return {
          file_url,
          filename: data.filename,
          size: buffer.length,
          mime_type: data.mimetype,
        };
      } catch (error) {
        fastify.log.error('File upload error:', error);
        return reply.code(500).send({ 
          error: 'File upload failed',
          message: error.message,
          details: error.stack,
        });
      }
    },
  });

  // Core.UploadPrivateFile - Upload files to private storage (requires signed URLs)
  fastify.post('/Core/UploadPrivateFile', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Upload a file to private storage',
      tags: ['Integrations'],
      security: [{ bearerAuth: [] }],
      consumes: ['multipart/form-data'],
    },
    handler: async (request, reply) => {
      try {
        const data = await request.file();
        
        if (!data) {
          return reply.code(400).send({ error: 'No file uploaded' });
        }

        // Create private uploads directory
        const privateUploadsDir = path.join(uploadsDir, 'private');
        await fs.mkdir(privateUploadsDir, { recursive: true });

        // Generate unique filename with user prefix for security
        const fileExt = path.extname(data.filename);
        const uniqueId = crypto.randomBytes(16).toString('hex');
        const filename = `${request.user.id}-${Date.now()}-${uniqueId}${fileExt}`;
        const filePath = path.join(privateUploadsDir, filename);

        // Save file to disk
        const buffer = await data.toBuffer();
        await fs.writeFile(filePath, buffer);

        // Return private file identifier (not direct URL)
        return {
          file_id: filename,
          filename: data.filename,
          size: buffer.length,
          mime_type: data.mimetype,
          message: 'Use CreateFileSignedUrl to access this file',
        };
      } catch (error) {
        fastify.log.error('Private file upload error:', error);
        return reply.code(500).send({ error: 'File upload failed' });
      }
    },
  });

  // Core.CreateFileSignedUrl - Generate temporary access URL for private files
  fastify.post('/Core/CreateFileSignedUrl', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Generate a temporary signed URL for a private file',
      tags: ['Integrations'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['file_id'],
        properties: {
          file_id: { type: 'string' },
          expires_in: { type: 'number', default: 3600 }, // seconds
        },
      },
    },
    handler: async (request, reply) => {
      const { file_id, expires_in = 3600 } = request.body;

      // Verify file exists and belongs to user (check user ID prefix)
      if (!file_id.startsWith(request.user.id)) {
        return reply.code(403).send({ error: 'Access denied' });
      }

      const privateUploadsDir = path.join(uploadsDir, 'private');
      const filePath = path.join(privateUploadsDir, file_id);

      try {
        await fs.access(filePath);
      } catch {
        return reply.code(404).send({ error: 'File not found' });
      }

      // Generate signed token (JWT with file_id and expiry)
      const token = fastify.jwt.sign(
        { file_id, user_id: request.user.id },
        { expiresIn: expires_in }
      );

      const backendUrl = fastify.config.BACKEND_URL || 'http://localhost:3001';
      const signed_url = `${backendUrl}/uploads/private/${file_id}?token=${token}`;

      return {
        signed_url,
        expires_at: new Date(Date.now() + expires_in * 1000).toISOString(),
      };
    },
  });

  // Serve private files with signed URL verification
  fastify.get('/uploads/private/:file_id', {
    schema: {
      description: 'Access private file with signed URL',
      tags: ['Integrations'],
      params: {
        type: 'object',
        required: ['file_id'],
        properties: {
          file_id: { type: 'string' },
        },
      },
      querystring: {
        type: 'object',
        required: ['token'],
        properties: {
          token: { type: 'string' },
        },
      },
    },
    handler: async (request, reply) => {
      const { file_id } = request.params;
      const { token } = request.query;

      try {
        // Verify JWT token
        const decoded = fastify.jwt.verify(token);
        
        if (decoded.file_id !== file_id) {
          return reply.code(403).send({ error: 'Invalid token' });
        }

        // Serve file
        const privateUploadsDir = path.join(uploadsDir, 'private');

        return reply.sendFile(file_id, privateUploadsDir);
      } catch {
        return reply.code(403).send({ error: 'Invalid or expired token' });
      }
    },
  });

  // Core.SendEmail - Send email (stub for now, integrate with SendGrid/SES later)
  fastify.post('/Core/SendEmail', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Send an email',
      tags: ['Integrations'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['to', 'subject', 'body'],
        properties: {
          to: { type: 'string', format: 'email' },
          subject: { type: 'string' },
          body: { type: 'string' },
          from_name: { type: 'string' },
          html: { type: 'boolean', default: false },
        },
      },
    },
    handler: async (request) => {
      const { to, subject, body, from_name } = request.body;

      // TODO: Integrate with SendGrid/AWS SES/etc
      fastify.log.info('Email would be sent:', { to, subject, from: from_name || 'Acreonix' });
      
      // For development, just log and return success
      console.log(`
========== EMAIL ==========
To: ${to}
Subject: ${subject}
From: ${from_name || 'Acreonix'}
Body: ${body}
===========================
      `);

      return {
        status: 'success',
        message: 'Email sent successfully (development mode - not actually sent)',
        to,
        subject,
      };
    },
  });

  // Core.GenerateImage - AI image generation (stub)
  fastify.post('/Core/GenerateImage', {
    onRequest: [fastify.authenticate],
    schema: {
      description: 'Generate an AI image',
      tags: ['Integrations'],
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['prompt'],
        properties: {
          prompt: { type: 'string' },
          size: { type: 'string', enum: ['256x256', '512x512', '1024x1024'], default: '512x512' },
        },
      },
    },
    handler: async (request) => {
      const { prompt, size } = request.body;

      // TODO: Integrate with DALL-E/Stable Diffusion/etc
      fastify.log.info('Image generation requested:', { prompt, size });

      return {
        status: 'success',
        message: 'Image generation not implemented yet',
        prompt,
        url: 'https://via.placeholder.com/512x512?text=AI+Image+Placeholder',
      };
    },
  });
}
