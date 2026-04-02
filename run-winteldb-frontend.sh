#!/bin/bash
# WINTELdb Frontend — Build and Run
# Serves on port 3000 (host) → 80 (nginx container)
# Dark brass design — Cooritalia competitive intelligence

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo "=== WINTELdb Frontend ==="
echo "Building Docker image..."
docker build -t winteldb-frontend .

# Stop existing container if running
docker rm -f winteldb-frontend 2>/dev/null || true

echo "Starting container..."
docker run -d \
  --name winteldb-frontend \
  --network crewai-network \
  -p 3000:80 \
  -e VITE_API_BASE_URL="${VITE_API_BASE_URL:-http://crewai-winteldb:8080}" \
  winteldb-frontend

echo "=== WINTELdb Frontend running ==="
echo "  URL: http://localhost:3000"
echo "  Container: winteldb-frontend"
echo "  Network: crewai-network"
echo "  Port mapping: 3000 → 80"
