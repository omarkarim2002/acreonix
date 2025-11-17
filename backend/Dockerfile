FROM node:20-alpine

WORKDIR /app

# Install dependencies (include dev deps so Prisma CLI is available)
COPY package*.json ./
RUN npm install --production=false

# Copy Prisma schema and generate client
COPY prisma ./prisma
RUN npm run prisma:generate

# Copy application code
COPY src ./src

# Create uploads and logs directories
RUN mkdir -p uploads logs

# Expose port
EXPOSE 3001

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s \
  CMD node -e "require('http').get('http://localhost:3001/health', (r) => { process.exit(r.statusCode === 200 ? 0 : 1); });"

# Start application
CMD ["node", "src/server.js"]
