# Stage 1: Build Frontend
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Production Server (hardened non-root container)
FROM node:20-alpine
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Copy backend files with non-root ownership
COPY --chown=node:node server.js ./
COPY --chown=node:node src/services ./src/services
COPY --chown=node:node data ./data

# Copy built frontend assets
COPY --chown=node:node --from=builder /app/dist ./dist

# Ensure data directory is writable by non-root user 'node'
RUN mkdir -p /app/data/stores && chown -R node:node /app/data

USER node

EXPOSE 3000

CMD ["node", "server.js"]
