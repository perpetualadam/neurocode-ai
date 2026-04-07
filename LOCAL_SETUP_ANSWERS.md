# NeuroCode AI — Local Setup: Direct Answers to Your Questions

**Quick Reference**: All your questions answered with specific details

---

## 1. Local Development Setup

### ✅ Can the entire stack run locally with Docker Compose?

**YES - Completely supported**

The existing `docker-compose.yml` runs all three services:
- **Frontend** (Next.js) on port 3000
- **Orchestrator** (Node.js/Express) on port 3001
- **Context Engine** (Python/FastAPI) on port 8000

All services communicate via Docker's internal network (`neurocode-network`).

### ✅ Are modifications needed for LLM providers and Prometheus?

**NO - No modifications needed**

The Docker Compose configuration already supports:
- **LLM Providers**: Configured via environment variables in `orchestrator/.env`
- **Prometheus Metrics**: Collected in-memory, no external server required

The enhancements are fully integrated and work out-of-the-box.

### ✅ Do metrics endpoints work with Docker Compose?

**YES - Fully functional**

Metrics endpoints work perfectly with Docker Compose:
- `GET /metrics` - Prometheus text format (both services)
- `GET /api/metrics` - JSON format (both services)
- No Prometheus server required for local development
- Metrics are collected in-memory by each service

---

## 2. Local LLM Provider Support

### ✅ Can I use Ollama on localhost:11434?

**YES - Fully supported**

**Setup**:
```bash
# Install Ollama
brew install ollama  # macOS
# or download from https://ollama.ai/download

# Start Ollama
ollama serve

# Pull a model (in another terminal)
ollama pull llama2

# Verify
curl http://localhost:11434/api/tags
```

**Configure orchestrator/.env**:
```env
LLM_PROVIDER=local
LLM_BASE_URL=http://localhost:11434
LLM_MODEL=llama2
```

### ✅ Can I use LM Studio or LocalAI?

**YES - Both fully supported**

**LM Studio**:
```env
LLM_PROVIDER=local
LLM_BASE_URL=http://localhost:1234
LLM_MODEL=mistral
```

**LocalAI**:
```env
LLM_PROVIDER=local
LLM_BASE_URL=http://localhost:8080
LLM_MODEL=neural-chat
```

### ✅ What environment variables are needed?

**Minimum for local LLM**:
```env
LLM_PROVIDER=local
LLM_BASE_URL=http://localhost:11434
LLM_MODEL=llama2
```

**Full configuration**:
```env
PORT=3001
NODE_ENV=development
LLM_PROVIDER=local
LLM_BASE_URL=http://localhost:11434
LLM_MODEL=llama2
LLM_TEMPERATURE=0.7
LLM_MAX_TOKENS=2000
CONTEXT_ENGINE_URL=http://localhost:8000
LOG_LEVEL=info
```

### ✅ Do all features work with local LLMs?

**YES - All core features work**

✅ **Works with local LLM**:
- Chat interface
- Code generation
- Code analysis
- Agent orchestration
- Metrics collection
- Terminal execution
- Code editor
- All core features

❌ **Requires internet** (optional):
- Web search tool (needs Google API)
- GitHub PR automation (needs GitHub token)

---

## 3. Local Metrics Collection

### ✅ Are Prometheus metrics collected via Docker Compose?

**YES - Fully functional**

Metrics are collected in-memory by each service:
- **Orchestrator**: 6 metrics tracked
- **Context Engine**: 6 metrics tracked
- No external Prometheus server required

### ✅ Can I access metrics in JSON format without Prometheus?

**YES - Completely independent**

```bash
# Orchestrator metrics (JSON)
curl http://localhost:3001/api/metrics | jq

# Context Engine metrics (JSON)
curl http://localhost:8000/api/metrics | jq
```

No Prometheus server needed for JSON format.

### ✅ Is Prometheus server required for metrics to work?

**NO - Completely optional**

**For local development**:
- Metrics endpoints work without Prometheus
- Metrics are collected in-memory
- Accessible via `/metrics` and `/api/metrics`

**Prometheus server is only needed for**:
- Persistent storage of metrics
- Historical data retention
- Alert rules
- Grafana dashboards
- Production monitoring

### ✅ Can I view metrics by just curling endpoints?

**YES - Absolutely**

```bash
# Prometheus format (text)
curl http://localhost:3001/metrics

# JSON format (structured)
curl http://localhost:3001/api/metrics | jq

# Specific metrics
curl http://localhost:3001/api/metrics | jq '.http_requests_total'
```

No additional tools needed.

---

## 4. System Requirements and Prerequisites

### Minimum System Requirements

| Requirement | Minimum | Recommended |
|-------------|---------|-------------|
| RAM | 8 GB | 16 GB |
| CPU Cores | 4 | 8 |
| Disk Space | 20 GB | 50 GB |
| Network | Optional* | Internet |

*Optional if using local LLM only

### Required Software Versions

| Software | Minimum | Recommended |
|----------|---------|-------------|
| Docker | 20.10 | 24.0+ |
| Docker Compose | 2.0 | 2.20+ |
| Node.js | 18 | 20 LTS |
| Python | 3.11 | 3.11+ |
| Git | 2.0 | 2.40+ |

### Optional Software (for local LLM)

| Software | Version | Purpose |
|----------|---------|---------|
| Ollama | Latest | Local LLM (recommended) |
| LM Studio | Latest | Alternative local LLM |
| LocalAI | Latest | Alternative local LLM |

### Port Requirements

| Port | Service | Required |
|------|---------|----------|
| 3000 | Frontend | Yes |
| 3001 | Orchestrator | Yes |
| 8000 | Context Engine | Yes |
| 11434 | Ollama | Only if using Ollama |
| 1234 | LM Studio | Only if using LM Studio |
| 8080 | LocalAI | Only if using LocalAI |

---

## 5. Quick Local Verification Test

### Complete Copy-Paste Guide (15 minutes)

#### Terminal 1: Start Ollama
```bash
ollama serve
# Wait for: "Listening on 127.0.0.1:11434"
```

#### Terminal 2: Pull Model and Configure
```bash
# Pull model
ollama pull llama2

# Verify Ollama
curl http://localhost:11434/api/tags

# Create .env file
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

# Start Docker Compose
docker-compose up
```

#### Terminal 3: Verify Everything
```bash
# Wait for all services to start (2-3 minutes)

# 1. Verify LLM provider
curl http://localhost:3001/api/llm-info
# Expected: {"provider":"local","model":"llama2","available":true,...}

# 2. Verify metrics (Prometheus format)
curl http://localhost:3001/metrics
# Expected: Prometheus text format with metrics

# 3. Verify metrics (JSON format)
curl http://localhost:3001/api/metrics | jq
# Expected: JSON with metric data

# 4. Test chat API
curl -X POST http://localhost:3001/api/orchestrate \
  -H "Content-Type: application/json" \
  -d '{"prompt":"What is 2+2?","context":[]}'
# Expected: JSON response with answer

# 5. Generate traffic and check metrics
for i in {1..5}; do curl http://localhost:3001/health; sleep 1; done

# 6. Check updated metrics
curl http://localhost:3001/api/metrics | jq '.http_requests_total'
# Expected: Increased request counts

# 7. Access frontend
open http://localhost:3000
# Expected: Next.js UI loads
```

### Expected Results

| Test | Expected Output | Status |
|------|-----------------|--------|
| LLM Info | `"available": true` | ✅ |
| Metrics (Prometheus) | Text format with `# HELP` | ✅ |
| Metrics (JSON) | JSON object with metrics | ✅ |
| Chat API | JSON response with answer | ✅ |
| Frontend | Next.js UI loads | ✅ |
| Health Check | `"status": "ok"` | ✅ |

### Estimated Setup Time

- **With Ollama pre-installed**: 5-10 minutes
- **Without Ollama**: 15-30 minutes (includes Ollama installation)
- **With cloud LLM (OpenAI)**: 2-3 minutes

---

## 6. Cloud Dependencies

### Features That Work Completely Offline

✅ **With local LLM (Ollama/LM Studio/LocalAI)**:
- Chat interface
- Code generation
- Code analysis
- Agent orchestration
- Metrics collection
- Terminal execution
- Code editor
- All core features

✅ **Metrics Collection**:
- All metrics endpoints
- Metrics collection
- Performance monitoring
- Request tracking

### Features Requiring Internet/Cloud Access (Optional)

❌ **Web Search Tool** (Optional):
- **Free Options**: DuckDuckGo (unlimited, no key), Bing (1,000/month), SerpAPI (100/month)
- **Paid Options**: Google ($5/1K queries), Brave (paid tier)
- **Configuration**: `SEARCH_PROVIDER`, `GOOGLE_API_KEY`, `BING_API_KEY`, etc.
- **Fallback**: Mock results if not configured
- **Setup Guide**: [INTERNET_FEATURES_GUIDE.md](INTERNET_FEATURES_GUIDE.md)

❌ **GitHub PR Automation** (Optional):
- **Requires**: GitHub Personal Access Token
- **Configuration**: `GITHUB_TOKEN`, `GITHUB_OWNER`, `GITHUB_REPO`
- **Fallback**: Disabled if not configured
- **Setup Guide**: [INTERNET_FEATURES_GUIDE.md](INTERNET_FEATURES_GUIDE.md)

❌ **Cloud LLM Providers** (Optional):
- OpenAI: `OPENAI_API_KEY`
- Anthropic: `ANTHROPIC_API_KEY`
- Groq: `GROQ_API_KEY`
- xAI: `XAI_API_KEY`
- Mistral: `MISTRAL_API_KEY`

### Offline Configuration (No Internet)

```env
# Completely offline with local LLM
PORT=3001
NODE_ENV=development
LLM_PROVIDER=local
LLM_BASE_URL=http://localhost:11434
LLM_MODEL=llama2
LLM_TEMPERATURE=0.7
LLM_MAX_TOKENS=2000
CONTEXT_ENGINE_URL=http://localhost:8000
LOG_LEVEL=info
SEARCH_PROVIDER=mock

# Do NOT set these (they require internet):
# GOOGLE_API_KEY=
# GOOGLE_SEARCH_ENGINE_ID=
# GITHUB_TOKEN=
# OPENAI_API_KEY=
```

### Full-Featured Configuration (Local LLM + Internet Features)

```env
# Local LLM + Web Search + GitHub Automation
PORT=3001
NODE_ENV=development
LLM_PROVIDER=local
LLM_BASE_URL=http://localhost:11434
LLM_MODEL=llama2
LLM_TEMPERATURE=0.7
LLM_MAX_TOKENS=2000
CONTEXT_ENGINE_URL=http://localhost:8000
LOG_LEVEL=info

# Web Search (Free - DuckDuckGo)
SEARCH_PROVIDER=duckduckgo

# GitHub Automation
GITHUB_TOKEN=ghp_your-token-here
GITHUB_OWNER=your-username
GITHUB_REPO=your-repo-name
```

**For detailed setup instructions, see**: [INTERNET_FEATURES_GUIDE.md](INTERNET_FEATURES_GUIDE.md)

---

## Summary Table

| Question | Answer | Details |
|----------|--------|---------|
| Docker Compose support? | ✅ YES | Works out-of-the-box |
| Modifications needed? | ❌ NO | Fully integrated |
| Metrics work locally? | ✅ YES | No Prometheus needed |
| Ollama support? | ✅ YES | Fully supported |
| LM Studio support? | ✅ YES | Fully supported |
| LocalAI support? | ✅ YES | Fully supported |
| All features work? | ✅ YES | Except web search & GitHub |
| Offline capable? | ✅ YES | With local LLM |
| Setup time? | 15-30 min | Depends on Ollama install |
| Minimum RAM? | 8 GB | 16 GB recommended |
| Minimum CPU? | 4 cores | 8 cores recommended |

---

## Quick Start Command

```bash
# 1. Start Ollama (Terminal 1)
ollama serve

# 2. Pull model and start services (Terminal 2)
ollama pull llama2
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
docker-compose up

# 3. Verify (Terminal 3)
curl http://localhost:3001/api/llm-info
curl http://localhost:3001/metrics
open http://localhost:3000
```

---

## Next Steps

1. **Read**: [LOCAL_DEVELOPMENT_GUIDE.md](LOCAL_DEVELOPMENT_GUIDE.md) - Detailed setup guide
2. **Install**: Ollama or choose another LLM provider
3. **Configure**: Create `orchestrator/.env` with your settings
4. **Start**: Run `docker-compose up`
5. **Verify**: Test endpoints and access frontend
6. **Develop**: Start building with NeuroCode AI

---

**Status**: ✅ COMPLETE  
**Date**: 2025-10-19  
**Version**: 1.0.0

