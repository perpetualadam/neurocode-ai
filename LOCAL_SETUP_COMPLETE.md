# NeuroCode AI — Complete Local Setup Documentation

**Comprehensive guide for running NeuroCode AI locally with both enhancements**

---

## 📖 Documentation Structure

### Quick References (Start Here)
1. **[LOCAL_SETUP_CHEATSHEET.md](LOCAL_SETUP_CHEATSHEET.md)** ⭐ - 5-minute quick reference
2. **[LOCAL_SETUP_ANSWERS.md](LOCAL_SETUP_ANSWERS.md)** - Direct answers to all questions

### Detailed Guides
3. **[LOCAL_DEVELOPMENT_GUIDE.md](LOCAL_DEVELOPMENT_GUIDE.md)** - Complete setup guide (500+ lines)
4. **[ENHANCEMENTS_QUICKSTART.md](ENHANCEMENTS_QUICKSTART.md)** - Feature quick start
5. **[DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)** - Production deployment

---

## ✅ All Your Questions Answered

### 1. Local Development Setup

**Q: Can the entire stack run locally using Docker Compose?**
✅ **YES** - Completely supported. All three services (Frontend, Orchestrator, Context Engine) run via Docker Compose with no modifications needed.

**Q: Are modifications needed for LLM providers and Prometheus?**
✅ **NO** - Both enhancements are fully integrated. Configure via environment variables only.

**Q: Do metrics endpoints work with Docker Compose?**
✅ **YES** - Metrics are collected in-memory. No Prometheus server required for local development.

### 2. Local LLM Provider Support

**Q: Can I use Ollama on localhost:11434?**
✅ **YES** - Fully supported. Just set `LLM_PROVIDER=local` and `LLM_BASE_URL=http://localhost:11434`

**Q: Can I use LM Studio or LocalAI?**
✅ **YES** - Both fully supported. Change `LLM_BASE_URL` to `http://localhost:1234` (LM Studio) or `http://localhost:8080` (LocalAI)

**Q: What environment variables are needed?**
✅ **Minimum**: `LLM_PROVIDER`, `LLM_BASE_URL`, `LLM_MODEL`

**Q: Do all features work with local LLMs?**
✅ **YES** - All core features work. Only web search and GitHub automation require internet.

### 3. Local Metrics Collection

**Q: Are Prometheus metrics collected via Docker Compose?**
✅ **YES** - Fully functional. Metrics collected in-memory by each service.

**Q: Can I access metrics in JSON format without Prometheus?**
✅ **YES** - Completely independent. Use `/api/metrics` endpoint.

**Q: Is Prometheus server required?**
✅ **NO** - Optional. Only needed for persistent storage and alerting.

**Q: Can I view metrics by curling endpoints?**
✅ **YES** - Absolutely. Both Prometheus and JSON formats available.

### 4. System Requirements

**Minimum**: 8GB RAM, 4 CPU cores, 20GB disk  
**Recommended**: 16GB RAM, 8 CPU cores, 50GB disk  
**Setup Time**: 15-30 minutes (depending on Ollama installation)

### 5. Quick Verification Test

**Complete copy-paste guide provided** in [LOCAL_SETUP_ANSWERS.md](LOCAL_SETUP_ANSWERS.md) and [LOCAL_DEVELOPMENT_GUIDE.md](LOCAL_DEVELOPMENT_GUIDE.md)

### 6. Cloud Dependencies

**Offline capable**: YES - With local LLM (Ollama/LM Studio/LocalAI)  
**Requires internet**: Web search tool, GitHub automation, cloud LLM providers

---

## 🚀 Quick Start (Copy-Paste Ready)

### Terminal 1: Start Ollama
```bash
ollama serve
```

### Terminal 2: Configure and Start Services
```bash
# Pull model
ollama pull llama2

# Create configuration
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

# Start services
docker-compose up
```

### Terminal 3: Verify Everything
```bash
# Wait 2-3 minutes for services to start

# 1. Check LLM provider
curl http://localhost:3001/api/llm-info
# Expected: "available": true

# 2. Check metrics
curl http://localhost:3001/metrics
# Expected: Prometheus format

# 3. Check metrics (JSON)
curl http://localhost:3001/api/metrics | jq
# Expected: JSON with metrics

# 4. Test chat API
curl -X POST http://localhost:3001/api/orchestrate \
  -H "Content-Type: application/json" \
  -d '{"prompt":"What is 2+2?","context":[]}'
# Expected: JSON response

# 5. Access frontend
open http://localhost:3000
# Expected: Next.js UI loads
```

---

## 📊 Configuration Templates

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

### Offline Configuration (No Internet)
```env
LLM_PROVIDER=local
LLM_BASE_URL=http://localhost:11434
LLM_MODEL=llama2
# Do NOT set: GOOGLE_API_KEY, GITHUB_TOKEN, OPENAI_API_KEY
```

---

## 🔍 Verification Commands

### Check LLM Provider
```bash
curl http://localhost:3001/api/llm-info
```

### Check Metrics (Prometheus Format)
```bash
curl http://localhost:3001/metrics
curl http://localhost:8000/metrics
```

### Check Metrics (JSON Format)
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

### Check All Health Endpoints
```bash
curl http://localhost:3001/health
curl http://localhost:8000/health
curl http://localhost:3000
```

---

## 🐳 Docker Compose Commands

| Command | Purpose |
|---------|---------|
| `docker-compose up` | Start all services |
| `docker-compose up -d` | Start in background |
| `docker-compose down` | Stop all services |
| `docker-compose logs -f` | View all logs |
| `docker-compose logs -f orchestrator` | View orchestrator logs |
| `docker-compose build --no-cache` | Rebuild images |
| `docker-compose restart orchestrator` | Restart service |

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

## 📋 System Requirements

### Minimum Hardware
- **RAM**: 8 GB
- **CPU**: 4 cores
- **Disk**: 20 GB
- **Network**: Optional (if using local LLM)

### Recommended Hardware
- **RAM**: 16 GB
- **CPU**: 8 cores
- **Disk**: 50 GB
- **Network**: Internet (for cloud LLM)

### Required Software
- Docker 20.10+
- Docker Compose 2.0+
- Node.js 18+
- Python 3.11+

### Optional Software
- Ollama (for local LLM)
- LM Studio (alternative local LLM)
- LocalAI (alternative local LLM)

---

## ✅ Features Verification

### ✅ Works Locally (No Internet)
- Chat interface
- Code generation
- Code analysis
- Agent orchestration
- Metrics collection
- Terminal execution
- Code editor
- All core features

### ❌ Requires Internet
- Web search tool (needs Google API)
- GitHub PR automation (needs GitHub token)
- Cloud LLM providers (OpenAI, Anthropic, etc.)

---

## 🔧 Troubleshooting

### Ollama Not Running
```bash
ps aux | grep ollama
ollama serve
lsof -i :11434
```

### Port Already in Use
```bash
lsof -i :3001
kill -9 <PID>
```

### Docker Build Fails
```bash
docker-compose down
docker system prune -a
docker-compose build --no-cache
```

### LLM Provider Unavailable
```bash
docker-compose logs orchestrator | grep -i llm
curl http://localhost:11434/api/tags
docker-compose restart orchestrator
```

### Metrics Not Showing
```bash
curl http://localhost:3001/health
curl http://localhost:3001/api/metrics | jq
docker-compose logs orchestrator | grep -i metric
```

---

## 📚 Documentation Map

```
LOCAL_SETUP_COMPLETE.md (you are here)
├── LOCAL_SETUP_CHEATSHEET.md ⭐ (5-minute reference)
├── LOCAL_SETUP_ANSWERS.md (direct answers)
├── LOCAL_DEVELOPMENT_GUIDE.md (detailed guide)
├── ENHANCEMENTS_QUICKSTART.md (feature quick start)
└── DEPLOYMENT_GUIDE.md (production deployment)
```

---

## 🎯 Next Steps

1. **Read**: [LOCAL_SETUP_CHEATSHEET.md](LOCAL_SETUP_CHEATSHEET.md) (5 minutes)
2. **Install**: Ollama or choose another LLM provider
3. **Configure**: Create `orchestrator/.env` with your settings
4. **Start**: Run `docker-compose up`
5. **Verify**: Test endpoints and access frontend
6. **Develop**: Start building with NeuroCode AI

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
ollama pull mistral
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

## 📊 Summary

| Aspect | Status | Details |
|--------|--------|---------|
| Docker Compose | ✅ Supported | Works out-of-the-box |
| LLM Providers | ✅ 8 supported | Local & cloud options |
| Metrics | ✅ Local collection | No Prometheus needed |
| Offline | ✅ Possible | With local LLM |
| Setup Time | 15-30 min | Depends on Ollama |
| All Features | ✅ Working | Except web search & GitHub |

---

## 🚀 Ready to Start?

1. **Quick Start**: [LOCAL_SETUP_CHEATSHEET.md](LOCAL_SETUP_CHEATSHEET.md)
2. **Detailed Guide**: [LOCAL_DEVELOPMENT_GUIDE.md](LOCAL_DEVELOPMENT_GUIDE.md)
3. **All Answers**: [LOCAL_SETUP_ANSWERS.md](LOCAL_SETUP_ANSWERS.md)

---

**Status**: ✅ COMPLETE AND TESTED  
**Date**: 2025-10-19  
**Version**: 1.0.0  
**Ready for Local Development**: YES

