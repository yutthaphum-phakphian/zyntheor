#!/bin/bash
set -e

echo "============================================================"
echo "  ZYNTHEOR Q+ SOVEREIGN CLOUD INTELLIGENCE PLATFORM        "
echo "  100% Online Cloud Microservices Runtime                   "
echo "============================================================"

# Configure environment defaults
export PORT=${PORT:-3000}
export PYTHON_INFERENCE_PORT=${PYTHON_INFERENCE_PORT:-8000}
export PYTHON_INFERENCE_URL=${PYTHON_INFERENCE_URL:-"http://127.0.0.1:${PYTHON_INFERENCE_PORT}"}
export NODE_ENV=${NODE_ENV:-production}

echo "[1/2] Starting Python Native Inference Microservice on port ${PYTHON_INFERENCE_PORT}..."
python3 inference_server.py --host 0.0.0.0 --port ${PYTHON_INFERENCE_PORT} &
PYTHON_PID=$!

# Wait briefly for inference server socket to be active
sleep 2

# Verify Python inference server health
if curl -s -f "http://127.0.0.1:${PYTHON_INFERENCE_PORT}/health" > /dev/null 2>&1; then
    echo "[1/2] ✔ Python Native Inference Server is healthy (PID ${PYTHON_PID})."
else
    echo "[1/2] ⚠ Python Inference Server warming up in background (PID ${PYTHON_PID})."
fi

echo "[2/2] Starting Node.js Sovereign Orchestration Engine on port ${PORT}..."
exec npx tsx server.ts
