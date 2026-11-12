# ==============================================================================
# ZYNTHEOR Q+ Sovereign Cloud Intelligence Platform
# Multi-Stage Production Dockerfile (100% Online Cloud Microservices)
# Packages Frontend, Node.js API Gateway, and Python 33.7M Inference Microservice
# ==============================================================================

# STAGE 1: Frontend Builder
FROM node:22-slim AS frontend-builder
WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    make \
    g++ \
    && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
RUN npm ci --legacy-peer-deps

COPY tsconfig.json vite.config.ts index.html ./
COPY src/ ./src/
COPY public/ ./public/
COPY lib/ ./lib/
COPY native_data/ ./native_data/

RUN npm run build

# STAGE 2: Production Container
FROM node:22-slim AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV PYTHON_INFERENCE_PORT=8000
ENV PYTHON_INFERENCE_URL=http://127.0.0.1:8000

# Install Python3, pip, and required system tools
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    python3-pip \
    curl \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Copy package specifications
COPY package*.json ./
COPY requirements.txt ./

# Install runtime dependencies
RUN npm ci --legacy-peer-deps --omit=dev || npm install --omit=dev --legacy-peer-deps
RUN pip3 install --no-cache-dir -r requirements.txt || true

# Copy compiled frontend build from builder stage
COPY --from=frontend-builder /app/dist ./dist

# Copy application source & model assets
COPY server.ts ./
COPY inference_server.py ./
COPY entrypoint.sh ./
COPY lib/ ./lib/
COPY qplus_native/ ./qplus_native/
COPY native_data/ ./native_data/
COPY src/ ./src/
COPY index.html ./
COPY tsconfig.json ./
COPY metadata.json ./

# Make entrypoint executable
RUN chmod +x ./entrypoint.sh

# Ensure /workspace exists for safe isolated sandbox execution
RUN mkdir -p /app/workspace /app/native_data && chmod 777 /app/workspace

# Expose primary port (Cloud Run, Render, Railway bind to PORT)
EXPOSE 3000
EXPOSE 8000

# Health check verifies both HTTP frontend and internal Python inference microservice
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD curl -f http://127.0.0.1:${PORT}/health || exit 1

ENTRYPOINT ["./entrypoint.sh"]
