# =========================================================
# FUEL API - MULTI-STAGE DOCKERFILE
# =========================================================

# =====================================
# 1. Dependencies
# =====================================

FROM node:20-slim AS deps

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci


# =====================================
# 2. Build
# =====================================

FROM node:20-slim AS builder

WORKDIR /app

# Prisma requires OpenSSL
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        openssl \
        ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Copy dependencies
COPY --from=deps /app/node_modules ./node_modules

# Copy application source
COPY . .

# Build-time placeholder only.
# Never pass production database credentials as build arguments.
ENV DATABASE_URL="postgresql://build:build@127.0.0.1:5432/build"

# Generate Prisma Client
RUN npx prisma generate

# Build TypeScript application
RUN npm run build


# =====================================
# 3. Production dependencies
# =====================================

FROM node:20-slim AS production-deps

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci --omit=dev


# =====================================
# 4. Production runtime
# =====================================

FROM node:20-slim AS production

WORKDIR /app

ENV NODE_ENV=production
ENV TZ=Africa/Addis_Ababa

# Runtime dependencies
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        openssl \
        ca-certificates \
        curl \
    && rm -rf /var/lib/apt/lists/*

# Production Node.js dependencies
COPY --from=production-deps /app/node_modules ./node_modules

# Compiled application
COPY --from=builder /app/dist ./dist

# Prisma schema and migrations
COPY --from=builder /app/prisma ./prisma

# Generated Prisma Client
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma

# Prisma packages, including generated runtime files
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma

# Prisma configuration
COPY --from=builder /app/prisma.config.ts ./prisma.config.ts

# Package metadata
COPY package.json package-lock.json ./

# Startup script
COPY docker-entrypoint.sh ./docker-entrypoint.sh

RUN chmod +x ./docker-entrypoint.sh

EXPOSE 8080

ENTRYPOINT ["./docker-entrypoint.sh"]
