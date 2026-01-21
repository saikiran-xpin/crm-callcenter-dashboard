# =============================================================================
# ICP AI Call Center Analytics Dashboard - Unified Dockerfile
# =============================================================================
# Builds React frontend and Express backend into a single production image.
#
# Build: docker build -t icp-call-center .
# Run:   docker run -p 3000:3000 -e MONGODB_URI=mongodb://host:27017 icp-call-center
# =============================================================================

# -----------------------------------------------------------------------------
# Stage 1: Build Frontend (React + Vite)
# -----------------------------------------------------------------------------
FROM node:20-alpine AS frontend-build

WORKDIR /app

# Copy frontend package files
COPY package*.json ./

# Install frontend dependencies
RUN npm ci

# Copy frontend source
COPY src ./src
COPY public ./public
COPY index.html ./
COPY vite.config.ts ./
COPY tailwind.config.js ./
COPY postcss.config.js ./
COPY tsconfig*.json ./

# Build frontend for production
RUN npm run build

# -----------------------------------------------------------------------------
# Stage 2: Build Backend (Express + TypeScript)
# -----------------------------------------------------------------------------
FROM node:20-alpine AS backend-build

WORKDIR /app

# Copy backend package files
COPY server/package*.json ./

# Install backend dependencies
RUN npm ci

# Copy backend source
COPY server/src ./src
COPY server/tsconfig.json ./

# Build backend TypeScript
RUN npm run build

# -----------------------------------------------------------------------------
# Stage 3: Production Image
# -----------------------------------------------------------------------------
FROM node:20-alpine AS production

WORKDIR /app

# Install dumb-init for proper signal handling
RUN apk add --no-cache dumb-init

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

# Copy backend package files and install production dependencies
WORKDIR /app/server
COPY server/package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Copy built backend to /app/server/dist
COPY --from=backend-build /app/dist ./dist

# Copy built frontend to /app/dist (server expects it at ../../dist relative to server/dist)
WORKDIR /app
COPY --from=frontend-build /app/dist ./dist

# Set ownership
RUN chown -R nodejs:nodejs /app

# Switch to non-root user
USER nodejs

# Environment variables
ENV NODE_ENV=production
ENV PORT=3000

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/health || exit 1

# Start server with dumb-init for proper signal handling
CMD ["dumb-init", "node", "server/dist/index.js"]
