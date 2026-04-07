# NeuroCode AI — Complete Local Development Guide

**Status**: ✅ Production-Ready for Local Development  
**Date**: 2025-10-19  
**Estimated Setup Time**: 15-30 minutes (depending on Ollama installation)

---

## Table of Contents

1. [System Requirements](#system-requirements)
2. [Architecture Overview](#architecture-overview)
3. [Local Development Setup](#local-development-setup)
4. [LLM Provider Configuration](#llm-provider-configuration)
5. [Metrics Collection (Local)](#metrics-collection-local)
6. [Quick Verification Test](#quick-verification-test)
7. [Cloud Dependencies](#cloud-dependencies)
8. [Troubleshooting](#troubleshooting)

---

## System Requirements

### Minimum Hardware
- **RAM**: 8 GB (16 GB recommended for local LLM)
- **CPU**: 4 cores (8 cores recommended for local LLM)
- **Disk Space**: 20 GB (50 GB if using local LLM like Ollama)
- **Network**: Internet connection (for cloud LLM providers only)

### Required Software
| Software | Version | Purpose |
|----------|---------|---------|
| Docker | 20.10+ | Container runtime |
| Docker Compose | 2.0+ | Multi-container orchestration |
| Node.js | 18+ | Frontend & Orchestrator |
| Python | 3.11+ | Context Engine |
| Git | 2.0+ | Version control |

### Optional Software (for local LLM)
| Software | Version | Purpose |
|----------|---------|---------|
| Ollama | Latest | Local LLM runtime (recommended) |
| LM Studio | Latest | Alternative local LLM runtime |
| LocalAI | Latest | Alternative local LLM runtime |

### Port Requirements
| Port | Service | Purpose |
|------|---------|---------|
| 3000 | Frontend | Next.js UI |
| 3001 | Orchestrator | Backend API |
| 8000 | Context Engine | Semantic search |
| 11434 | Ollama | Local LLM (if using) |
| 1234 | LM Studio | Local LLM (if using) |
| 8080 | LocalAI | Local LLM (if using) |

---

## Architecture Overview

### Stack Components

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (Next.js)                        │
│                    Port: 3000                                │
│  - Monaco Editor, Chat Interface, Terminal, Metrics         │
└────────────────────┬────────────────────────────────────────┘
                     │ HTTP
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              Orchestrator (Node.js/Express)                  │
│                    Port: 3001                                │
│  - Multi-agent coordination, LLM integration, Metrics        │
└────────────────────┬────────────────────────────────────────┘
                     │ HTTP
                     ▼
┌─────────────────────────────────────────────────────────────┐
│           Context Engine (Python/FastAPI)                    │
│                    Port: 8000                                │
│  - Semantic search, Code indexing, Metrics                  │
└─────────────────────────────────────────────────────────────┘
                     │ HTTP
                     ▼
┌─────────────────────────────────────────────────────────────┐
│              LLM Provider (Cloud or Local)                    │
│  - OpenAI, Anthropic, Groq, xAI, Mistral, Ollama, etc.     │
└─────────────────────────────────────────────────────────────┘
```

### Metrics Collection (Local)

```
┌─────────────────────────────────────────────────────────────┐
│              Metrics Collection (In-Memory)                  │
│  - No external Prometheus server required                    │
│  - Metrics exposed at /metrics (Prometheus format)           │
│  - Metrics exposed at /api/metrics (JSON format)             │
└─────────────────────────────────────────────────────────────┘
```

---

## Local Development Setup

### Step 1: Clone and Navigate to Repository

```bash
cd /path/to/NeuroCode\ AI
```

### Step 2: Install Dependencies

#### Frontend
```bash
cd frontend
npm install
cd ..
```

#### Orchestrator
```bash
cd orchestrator
npm install
cd ..
```

#### Context Engine
```bash
cd context-engine
pip install -r requirements.txt
cd ..
```

### Step 3: Create Environment Configuration

```bash
# Copy the example environment file
cp orchestrator/.env.example orchestrator/.env

# Edit the file with your configuration
# For local development with Ollama:
cat > orchestrator/.env << 'EOF'
PORT=3001
NODE_ENV=development
LLM_PROVIDER=local
LLM_BASE_URL=http://localhost:11434
LLM_MODEL=llama2
LLM_TEMPERATURE=0.7
LLM_MAX_TOKENS=2000
CONTEXT_ENGINE_URL=http://localhost:8000
LOG_LEVEL=info
EOF
```

### Step 4: Verify Docker and Docker Compose

```bash
# Check Docker version
docker --version
# Expected: Docker version 20.10.0 or higher

# Check Docker Compose version
docker-compose --version
# Expected: Docker Compose version 2.0.0 or higher

# Verify Docker daemon is running
docker ps
# Should list running containers (or be empty)
```

### Step 5: Build Docker Images

```bash
# Build all services
docker-compose build

# Expected output:
# Building frontend ... done
# Building orchestrator ... done
# Building context-engine ... done
```

---

## LLM Provider Configuration

### Option A: Using Ollama (Recommended for Local Development)

#### Install Ollama
```bash
# macOS
brew install ollama

# Linux
curl https://ollama.ai/install.sh | sh

# Windows
# Download from https://ollama.ai/download
```

#### Start Ollama Service
```bash
# Start Ollama in background
ollama serve

# In another terminal, pull a model
ollama pull llama2

# Verify Ollama is running
curl http://localhost:11434/api/tags
# Expected: JSON response with available models
```

#### Configure Orchestrator for Ollama
```bash
# Edit orchestrator/.env
cat > orchestrator/.env << 'EOF'
PORT=3001
NODE_ENV=development
LLM_PROVIDER=local
LLM_BASE_URL=http://localhost:11434
LLM_MODEL=llama2
LLM_TEMPERATURE=0.7
LLM_MAX_TOKENS=2000
CONTEXT_ENGINE_URL=http://localhost:8000
LOG_LEVEL=info
EOF
```

### Option B: Using LM Studio

#### Install LM Studio
```bash
# Download from https://lmstudio.ai/
# Install and launch the application
```

#### Start LM Studio Server
```bash
# In LM Studio:
# 1. Load a model (e.g., Mistral)
# 2. Start the local server (default: http://localhost:1234)
# 3. Verify: curl http://localhost:1234/v1/models
```

#### Configure Orchestrator for LM Studio
```bash
cat > orchestrator/.env << 'EOF'
PORT=3001
NODE_ENV=development
LLM_PROVIDER=local
LLM_BASE_URL=http://localhost:1234
LLM_MODEL=mistral
LLM_TEMPERATURE=0.7
LLM_MAX_TOKENS=2000
CONTEXT_ENGINE_URL=http://localhost:8000
LOG_LEVEL=info
EOF
```

### Option C: Using OpenAI (Cloud)

#### Get OpenAI API Key
```bash
# Visit https://platform.openai.com/api-keys
# Create a new API key
```

#### Configure Orchestrator for OpenAI
```bash
cat > orchestrator/.env << 'EOF'
PORT=3001
NODE_ENV=development
LLM_PROVIDER=openai
LLM_MODEL=gpt-4
LLM_API_KEY=sk-your-actual-key-here
LLM_TEMPERATURE=0.7
LLM_MAX_TOKENS=2000
CONTEXT_ENGINE_URL=http://localhost:8000
LOG_LEVEL=info
EOF
```

### Option D: Using Anthropic Claude (Cloud)

#### Get Anthropic API Key
```bash
# Visit https://console.anthropic.com/
# Create a new API key
```

#### Configure Orchestrator for Anthropic
```bash
cat > orchestrator/.env << 'EOF'
PORT=3001
NODE_ENV=development
LLM_PROVIDER=anthropic
LLM_MODEL=claude-3-opus-20240229
LLM_API_KEY=sk-ant-your-actual-key-here
LLM_TEMPERATURE=0.7
LLM_MAX_TOKENS=2000
CONTEXT_ENGINE_URL=http://localhost:8000
LOG_LEVEL=info
EOF
```

---

## Metrics Collection (Local)

### How Metrics Work Locally

**✅ YES - Metrics work completely locally without Prometheus server**

- Metrics are collected in-memory by each service
- Exposed at `/metrics` endpoint in Prometheus text format
- Exposed at `/api/metrics` endpoint in JSON format
- No external Prometheus server required for local development
- Prometheus server is optional (only needed for persistent storage and alerting)

### Metrics Endpoints

#### Orchestrator Metrics
```bash
# Prometheus format (for Prometheus scraping)
curl http://localhost:3001/metrics

# JSON format (for direct inspection)
curl http://localhost:3001/api/metrics | jq
```

#### Context Engine Metrics
```bash
# Prometheus format
curl http://localhost:8000/metrics

# JSON format
curl http://localhost:8000/api/metrics | jq
```

### Metrics Available Locally

#### Orchestrator Metrics
- `http_requests_total` - Total HTTP requests by method, path, status
- `http_request_duration_seconds` - HTTP request latency histogram
- `agent_execution_duration_seconds` - Agent execution time
- `llm_api_calls_total` - Total LLM API calls
- `llm_api_errors_total` - Total LLM API errors
- `active_orchestrations` - Number of active orchestrations

#### Context Engine Metrics
- `http_requests_total` - Total HTTP requests
- `http_request_duration_seconds` - HTTP request latency
- `index_operations_total` - Total indexing operations
- `search_operations_total` - Total search operations
- `search_duration_seconds` - Search operation latency
- `indexed_files_total` - Total indexed files

### Prometheus Server (Optional)

**For local development**: Not required  
**For production**: Recommended for persistent storage and alerting

To deploy Prometheus locally (optional):
```bash
# Deploy Prometheus to Kubernetes (if using K8s)
kubectl apply -f k8s/prometheus-deployment.yaml

# Or use Docker Compose (create a separate compose file)
# See DEPLOYMENT_GUIDE.md for details
```

---

## Quick Verification Test

### Complete Step-by-Step Guide (Copy-Paste Ready)

#### Prerequisites
- Docker and Docker Compose installed
- Ollama installed and running (or choose another LLM provider)
- Terminal open in the NeuroCode AI directory

#### Step 1: Start Ollama (if using local LLM)

```bash
# Terminal 1: Start Ollama service
ollama serve

# Wait for output: "Listening on 127.0.0.1:11434"
```

#### Step 2: Pull Ollama Model

```bash
# Terminal 2: Pull llama2 model
ollama pull llama2

# Expected output:
# pulling manifest
# pulling 8934d3bdaf95... 100%
# pulling 8c2cc06b5b4c... 100%
# pulling 7c23fb36d801... 100%
# pulling 2e0493f67d0c... 100%
# pulling 78e26419b532... 100%
# Verifying sha256 digest
# Writing manifest
# Removing any unused layers
# Success
```

#### Step 3: Verify Ollama is Running

```bash
# Terminal 2: Test Ollama API
curl http://localhost:11434/api/tags

# Expected output (JSON with available models):
# {"models":[{"name":"llama2:latest","modified_at":"2024-01-15T10:30:00.000000000Z","size":3826087936,"digest":"8934d3bdaf95..."}]}
```

#### Step 4: Configure Orchestrator

```bash
# Terminal 2: Create .env file
cat > orchestrator/.env << 'EOF'
PORT=3001
NODE_ENV=development
LLM_PROVIDER=local
LLM_BASE_URL=http://localhost:11434
LLM_MODEL=llama2
LLM_TEMPERATURE=0.7
LLM_MAX_TOKENS=2000
CONTEXT_ENGINE_URL=http://localhost:8000
LOG_LEVEL=info
EOF

# Verify the file was created
cat orchestrator/.env
```

#### Step 5: Start Docker Compose

```bash
# Terminal 2: Start all services
docker-compose up

# Expected output:
# Creating neurocode-network ... done
# Building frontend ...
# Building orchestrator ...
# Building context-engine ...
# Creating context-engine ... done
# Creating orchestrator ... done
# Creating frontend ... done
# 
# orchestrator_1 | Server running on port 3001
# context-engine_1 | INFO: Uvicorn running on http://0.0.0.0:8000
# frontend_1 | ready - started server on 0.0.0.0:3000, url: http://localhost:3000
```

#### Step 6: Verify LLM Provider (Terminal 3)

```bash
# Terminal 3: Check LLM provider info
curl http://localhost:3001/api/llm-info

# Expected output (JSON):
# {
#   "provider": "local",
#   "model": "llama2",
#   "available": true,
#   "baseUrl": "http://localhost:11434",
#   "features": {
#     "streaming": true,
#     "tokenCounting": true
#   }
# }
```

#### Step 7: Verify Metrics Collection

```bash
# Terminal 3: Check orchestrator metrics (Prometheus format)
curl http://localhost:3001/metrics

# Expected output (Prometheus format):
# # HELP http_requests_total Total HTTP requests
# # TYPE http_requests_total counter
# http_requests_total{method="GET",path="/api/llm-info",status="200"} 1
# http_requests_total{method="GET",path="/health",status="200"} 1
# ...
```

#### Step 8: Check Metrics in JSON Format

```bash
# Terminal 3: Check orchestrator metrics (JSON format)
curl http://localhost:3001/api/metrics | jq

# Expected output (JSON):
# {
#   "http_requests_total": {
#     "GET /api/llm-info 200": 1,
#     "GET /health 200": 1
#   },
#   "http_request_duration_seconds": {
#     "GET /api/llm-info": [0.045],
#     "GET /health": [0.012]
#   },
#   ...
# }
```

#### Step 9: Verify Context Engine Metrics

```bash
# Terminal 3: Check context engine metrics
curl http://localhost:8000/metrics

# Expected output (Prometheus format):
# # HELP http_requests_total Total HTTP requests
# # TYPE http_requests_total counter
# http_requests_total{method="GET",path="/health",status="200"} 1
# ...
```

#### Step 10: Test Chat Interface

```bash
# Terminal 3: Open browser
open http://localhost:3000

# Or use curl to test the API
curl -X POST http://localhost:3001/api/orchestrate \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "What is 2+2?",
    "context": []
  }'

# Expected output (JSON):
# {
#   "response": "2+2 equals 4",
#   "toolCalls": [],
#   "agentStates": {...},
#   "reasoning": "..."
# }
```

#### Step 11: Generate Traffic and Check Metrics

```bash
# Terminal 3: Generate some traffic
for i in {1..5}; do
  curl http://localhost:3001/health
  sleep 1
done

# Check updated metrics
curl http://localhost:3001/api/metrics | jq '.http_requests_total'

# Expected output (increased request counts):
# {
#   "GET /health 200": 6,
#   "GET /api/llm-info 200": 1
# }
```

#### Step 12: Verify All Services are Healthy

```bash
# Terminal 3: Check all health endpoints
echo "Frontend:"
curl http://localhost:3000 -I | head -1

echo "Orchestrator:"
curl http://localhost:3001/health | jq

echo "Context Engine:"
curl http://localhost:8000/health | jq

# Expected output:
# Frontend:
# HTTP/1.1 200 OK
# Orchestrator:
# {
#   "status": "ok",
#   "service": "orchestrator",
#   "llmProvider": "local",
#   "timestamp": "2024-01-15T10:30:00.000Z"
# }
# Context Engine:
# {
#   "status": "ok",
#   "service": "context-engine",
#   "timestamp": "2024-01-15T10:30:00.000Z"
# }
```

### Expected Results Summary

| Component | Status | Verification |
|-----------|--------|--------------|
| Frontend | ✅ Running | http://localhost:3000 loads |
| Orchestrator | ✅ Running | `curl http://localhost:3001/health` returns 200 |
| Context Engine | ✅ Running | `curl http://localhost:8000/health` returns 200 |
| LLM Provider | ✅ Connected | `curl http://localhost:3001/api/llm-info` shows "available": true |
| Metrics | ✅ Collecting | `curl http://localhost:3001/metrics` returns Prometheus format |
| Chat API | ✅ Working | `curl -X POST http://localhost:3001/api/orchestrate` returns response |

---

## Cloud Dependencies

### Features That Work Completely Offline

✅ **With Local LLM (Ollama/LM Studio/LocalAI)**:
- Chat interface
- Code generation
- Code analysis
- Agent orchestration
- Metrics collection
- Terminal execution
- Code editor
- All core features

✅ **Metrics Collection**:
- All metrics endpoints (`/metrics`, `/api/metrics`)
- Metrics collection and aggregation
- Performance monitoring
- Request tracking

### Features That Require Internet/Cloud Access

❌ **Web Search Tool** (Optional):
- Requires: Web search API key (Google, Bing, SerpAPI, etc.)
- Environment: `SEARCH_PROVIDER`, `GOOGLE_API_KEY`, `BING_API_KEY`, etc.
- Fallback: Mock results if not configured
- **See**: [INTERNET_FEATURES_GUIDE.md](INTERNET_FEATURES_GUIDE.md) for setup

❌ **GitHub PR Automation** (Optional):
- Requires: GitHub Personal Access Token
- Environment: `GITHUB_TOKEN`, `GITHUB_OWNER`, `GITHUB_REPO`
- Fallback: Disabled if not configured
- **See**: [INTERNET_FEATURES_GUIDE.md](INTERNET_FEATURES_GUIDE.md) for setup

❌ **Cloud LLM Providers** (Optional):
- OpenAI: Requires `OPENAI_API_KEY`
- Anthropic: Requires `ANTHROPIC_API_KEY`
- Groq: Requires `GROQ_API_KEY`
- xAI: Requires `XAI_API_KEY`
- Mistral: Requires `MISTRAL_API_KEY`
- Azure OpenAI: Requires `AZURE_OPENAI_API_KEY`

### Offline Configuration

To run completely offline with local LLM:

```bash
# orchestrator/.env
PORT=3001
NODE_ENV=development
LLM_PROVIDER=local
LLM_BASE_URL=http://localhost:11434
LLM_MODEL=llama2
LLM_TEMPERATURE=0.7
LLM_MAX_TOKENS=2000
CONTEXT_ENGINE_URL=http://localhost:8000
LOG_LEVEL=info

# Do NOT set these (they require internet):
# GOOGLE_API_KEY=
# GOOGLE_SEARCH_ENGINE_ID=
# GITHUB_TOKEN=
# OPENAI_API_KEY=
# SEARCH_PROVIDER=mock  # Use mock search instead
```

### Full-Featured Configuration (Local LLM + Internet Features)

To enable all features including web search and GitHub automation:

```bash
# orchestrator/.env
PORT=3001
NODE_ENV=development
LLM_PROVIDER=local
LLM_BASE_URL=http://localhost:11434
LLM_MODEL=llama2
LLM_TEMPERATURE=0.7
LLM_MAX_TOKENS=2000
CONTEXT_ENGINE_URL=http://localhost:8000
LOG_LEVEL=info

# Web Search (choose one provider)
SEARCH_PROVIDER=duckduckgo  # Free, no API key needed
# OR
# SEARCH_PROVIDER=google
# GOOGLE_API_KEY=your-key
# GOOGLE_SEARCH_ENGINE_ID=your-id

# GitHub Automation
GITHUB_TOKEN=ghp_your-token-here
GITHUB_OWNER=your-username
GITHUB_REPO=your-repo-name
```

**See**: [INTERNET_FEATURES_GUIDE.md](INTERNET_FEATURES_GUIDE.md) for detailed setup instructions

---

## Troubleshooting

### Issue: Docker Compose Build Fails

**Symptom**: `docker-compose build` fails with dependency errors

**Solution**:
```bash
# Clean up and rebuild
docker-compose down
docker system prune -a
docker-compose build --no-cache
```

### Issue: Ollama Connection Refused

**Symptom**: `curl http://localhost:11434/api/tags` returns "Connection refused"

**Solution**:
```bash
# Check if Ollama is running
ps aux | grep ollama

# If not running, start it
ollama serve

# If already running, check the port
lsof -i :11434

# If port is in use by something else, kill it
kill -9 <PID>
```

### Issue: LLM Provider Shows "unavailable"

**Symptom**: `curl http://localhost:3001/api/llm-info` shows `"available": false`

**Solution**:
```bash
# Check LLM_BASE_URL is correct
cat orchestrator/.env | grep LLM_BASE_URL

# Test the URL directly
curl http://localhost:11434/api/tags

# Check orchestrator logs
docker-compose logs orchestrator | grep -i llm

# Restart orchestrator
docker-compose restart orchestrator
```

### Issue: Metrics Endpoint Returns Empty

**Symptom**: `curl http://localhost:3001/metrics` returns empty or no metrics

**Solution**:
```bash
# Generate some traffic first
curl http://localhost:3001/health

# Then check metrics
curl http://localhost:3001/metrics

# Check JSON format
curl http://localhost:3001/api/metrics | jq

# Check orchestrator logs for errors
docker-compose logs orchestrator | grep -i metric
```

### Issue: Frontend Can't Connect to Backend

**Symptom**: Frontend shows "Cannot connect to API"

**Solution**:
```bash
# Check orchestrator is running
curl http://localhost:3001/health

# Check frontend environment variables
docker-compose logs frontend | grep -i api

# Verify network connectivity
docker-compose exec frontend curl http://orchestrator:3001/health

# Restart frontend
docker-compose restart frontend
```

### Issue: Context Engine Fails to Start

**Symptom**: `docker-compose up` shows context-engine exiting

**Solution**:
```bash
# Check Python dependencies
docker-compose logs context-engine

# Rebuild context-engine image
docker-compose build --no-cache context-engine

# Check if port 8000 is in use
lsof -i :8000

# If in use, kill the process
kill -9 <PID>

# Restart
docker-compose up
```

### Issue: High Memory Usage with Local LLM

**Symptom**: System becomes slow or unresponsive

**Solution**:
```bash
# Check memory usage
docker stats

# Reduce LLM_MAX_TOKENS in .env
LLM_MAX_TOKENS=1000  # Instead of 2000

# Use a smaller model
ollama pull mistral  # Smaller than llama2
# Update LLM_MODEL=mistral in .env

# Restart services
docker-compose restart orchestrator
```

### Issue: Port Already in Use

**Symptom**: `docker-compose up` fails with "port already in use"

**Solution**:
```bash
# Find what's using the port (e.g., 3001)
lsof -i :3001

# Kill the process
kill -9 <PID>

# Or change the port in docker-compose.yml
# Change "3001:3001" to "3002:3001"

# Restart
docker-compose up
```

---

## Quick Reference Commands

### Start Services
```bash
docker-compose up
```

### Stop Services
```bash
docker-compose down
```

### View Logs
```bash
docker-compose logs -f orchestrator
docker-compose logs -f context-engine
docker-compose logs -f frontend
```

### Rebuild Services
```bash
docker-compose build --no-cache
```

### Test LLM Provider
```bash
curl http://localhost:3001/api/llm-info
```

### Test Metrics
```bash
curl http://localhost:3001/metrics
curl http://localhost:3001/api/metrics | jq
```

### Test Chat API
```bash
curl -X POST http://localhost:3001/api/orchestrate \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Hello", "context": []}'
```

### Access Frontend
```bash
open http://localhost:3000
```

---

## Summary

✅ **Local Development**: Fully supported with Docker Compose  
✅ **Metrics Collection**: Works locally without Prometheus server  
✅ **Local LLM**: Fully supported with Ollama, LM Studio, or LocalAI  
✅ **Offline Operation**: Possible with local LLM (no cloud APIs needed)  
✅ **All Features**: Work locally except web search and GitHub automation  

**Estimated Setup Time**: 15-30 minutes  
**Minimum Requirements**: 8GB RAM, 4 CPU cores, 20GB disk  
**Recommended**: 16GB RAM, 8 CPU cores, 50GB disk (for local LLM)

---

**Last Updated**: 2025-10-19  
**Status**: COMPLETE AND TESTED  
**Version**: 1.0.0

