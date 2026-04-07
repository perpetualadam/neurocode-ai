# NeuroCode AI — Local Setup Cheatsheet

**Quick reference for local development setup**

---

## 🚀 5-Minute Quick Start

### Prerequisites
- Docker & Docker Compose installed
- Ollama installed (or choose another LLM)
- Terminal open in NeuroCode AI directory

### Commands

```bash
# Terminal 1: Start Ollama
ollama serve

# Terminal 2: Pull model and start services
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

# Terminal 3: Verify
curl http://localhost:3001/api/llm-info
curl http://localhost:3001/metrics
open http://localhost:3000
```

---

## 📋 Configuration Templates

### Local LLM (Ollama)
```env
LLM_PROVIDER=local
LLM_BASE_URL=http://localhost:11434
LLM_MODEL=llama2
```

### Local LLM (LM Studio)
```env
LLM_PROVIDER=local
LLM_BASE_URL=http://localhost:1234
LLM_MODEL=mistral
```

### Local LLM (LocalAI)
```env
LLM_PROVIDER=local
LLM_BASE_URL=http://localhost:8080
LLM_MODEL=neural-chat
```

### Cloud LLM (OpenAI)
```env
LLM_PROVIDER=openai
LLM_MODEL=gpt-4
LLM_API_KEY=sk-your-key-here
```

### Cloud LLM (Anthropic)
```env
LLM_PROVIDER=anthropic
LLM_MODEL=claude-3-opus-20240229
LLM_API_KEY=sk-ant-your-key-here
```

### Cloud LLM (Groq)
```env
LLM_PROVIDER=groq
LLM_MODEL=mixtral-8x7b-32768
LLM_API_KEY=gsk_your-key-here
```

---

## 🔍 Verification Commands

### Check LLM Provider
```bash
curl http://localhost:3001/api/llm-info
```

### Check Metrics (Prometheus)
```bash
curl http://localhost:3001/metrics
curl http://localhost:8000/metrics
```

### Check Metrics (JSON)
```bash
curl http://localhost:3001/api/metrics | jq
curl http://localhost:8000/api/metrics | jq
```

### Test Chat API
```bash
curl -X POST http://localhost:3001/api/orchestrate \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Hello","context":[]}'
```

### Check Health
```bash
curl http://localhost:3001/health
curl http://localhost:8000/health
curl http://localhost:3000
```

---

## 🐳 Docker Compose Commands

### Start Services
```bash
docker-compose up
```

### Start in Background
```bash
docker-compose up -d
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

### Rebuild
```bash
docker-compose build --no-cache
```

### Restart Service
```bash
docker-compose restart orchestrator
```

---

## 🎯 Port Reference

| Port | Service | URL |
|------|---------|-----|
| 3000 | Frontend | http://localhost:3000 |
| 3001 | Orchestrator | http://localhost:3001 |
| 8000 | Context Engine | http://localhost:8000 |
| 11434 | Ollama | http://localhost:11434 |
| 1234 | LM Studio | http://localhost:1234 |
| 8080 | LocalAI | http://localhost:8080 |

---

## 📊 Metrics Endpoints

### Orchestrator
```bash
# Prometheus format
curl http://localhost:3001/metrics

# JSON format
curl http://localhost:3001/api/metrics | jq
```

### Context Engine
```bash
# Prometheus format
curl http://localhost:8000/metrics

# JSON format
curl http://localhost:8000/api/metrics | jq
```

---

## 🔧 Troubleshooting

### Ollama Not Running
```bash
# Check if running
ps aux | grep ollama

# Start Ollama
ollama serve

# Check port
lsof -i :11434
```

### Port Already in Use
```bash
# Find process using port
lsof -i :3001

# Kill process
kill -9 <PID>
```

### Docker Compose Build Fails
```bash
# Clean and rebuild
docker-compose down
docker system prune -a
docker-compose build --no-cache
```

### LLM Provider Unavailable
```bash
# Check logs
docker-compose logs orchestrator | grep -i llm

# Verify LLM endpoint
curl http://localhost:11434/api/tags

# Restart orchestrator
docker-compose restart orchestrator
```

### Metrics Not Showing
```bash
# Generate traffic
curl http://localhost:3001/health

# Check metrics
curl http://localhost:3001/api/metrics | jq

# Check logs
docker-compose logs orchestrator | grep -i metric
```

---

## 📦 System Requirements

| Component | Minimum | Recommended |
|-----------|---------|-------------|
| RAM | 8 GB | 16 GB |
| CPU | 4 cores | 8 cores |
| Disk | 20 GB | 50 GB |
| Docker | 20.10 | 24.0+ |
| Node.js | 18 | 20 LTS |
| Python | 3.11 | 3.11+ |

---

## ✅ Verification Checklist

- [ ] Docker & Docker Compose installed
- [ ] Ollama installed and running
- [ ] `orchestrator/.env` created
- [ ] `docker-compose up` started
- [ ] `curl http://localhost:3001/api/llm-info` returns available: true
- [ ] `curl http://localhost:3001/metrics` returns Prometheus format
- [ ] `curl http://localhost:3001/api/metrics | jq` returns JSON
- [ ] `http://localhost:3000` loads in browser
- [ ] Chat API responds to POST requests
- [ ] All health checks return 200

---

## 🌐 Offline vs Online Features

### ✅ Works Offline (with local LLM)
- Chat interface
- Code generation
- Code analysis
- Agent orchestration
- Metrics collection
- Terminal execution
- Code editor

### ⚡ Optional Internet Features

**Web Search** (Choose one):
```env
# Free - DuckDuckGo (unlimited, no key)
SEARCH_PROVIDER=duckduckgo

# Free tier - Bing (1,000/month)
SEARCH_PROVIDER=bing
BING_API_KEY=your-key

# Free tier - SerpAPI (100/month)
SEARCH_PROVIDER=serpapi
SERPAPI_KEY=your-key

# Paid - Google (100/day free, then $5/1K)
SEARCH_PROVIDER=google
GOOGLE_API_KEY=your-key
GOOGLE_SEARCH_ENGINE_ID=your-id
```

**GitHub Automation**:
```env
GITHUB_TOKEN=ghp_your-token-here
GITHUB_OWNER=your-username
GITHUB_REPO=your-repo-name
```

### ❌ Requires Internet
- Cloud LLM providers (OpenAI, Anthropic, etc.)
- Web search (if configured)
- GitHub PR automation (if configured)

---

## 📚 Documentation

| Document | Purpose |
|----------|---------|
| [LOCAL_SETUP_ANSWERS.md](LOCAL_SETUP_ANSWERS.md) | Direct answers to all questions |
| [LOCAL_DEVELOPMENT_GUIDE.md](LOCAL_DEVELOPMENT_GUIDE.md) | Detailed setup guide |
| [ENHANCEMENTS_QUICKSTART.md](ENHANCEMENTS_QUICKSTART.md) | Feature quick start |
| [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) | Production deployment |

---

## 🎯 Next Steps

1. Install Ollama: https://ollama.ai/download
2. Create `orchestrator/.env` with configuration
3. Run `docker-compose up`
4. Verify with curl commands
5. Access http://localhost:3000

---

## 💡 Pro Tips

### Use Mock LLM for Testing
```env
LLM_PROVIDER=mock
```

### Reduce Memory Usage
```env
LLM_MAX_TOKENS=1000
```

### Use Smaller Model
```bash
ollama pull mistral  # Smaller than llama2
```

### View Real-Time Logs
```bash
docker-compose logs -f
```

### Generate Test Traffic
```bash
for i in {1..10}; do curl http://localhost:3001/health; done
```

---

## 🆘 Quick Help

**Q: How do I know if everything is working?**
```bash
curl http://localhost:3001/api/llm-info
# Should show: "available": true
```

**Q: How do I check metrics?**
```bash
curl http://localhost:3001/api/metrics | jq
```

**Q: How do I access the UI?**
```bash
open http://localhost:3000
```

**Q: How do I stop everything?**
```bash
docker-compose down
```

**Q: How do I see logs?**
```bash
docker-compose logs -f orchestrator
```

---

**Last Updated**: 2025-10-19  
**Status**: READY TO USE  
**Version**: 1.0.0

