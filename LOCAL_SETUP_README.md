# 🚀 NeuroCode AI — Local Setup Documentation

**Complete guide for running NeuroCode AI locally with both enhancements**

---

## 📖 Choose Your Documentation

### ⭐ I'm in a hurry (5 minutes)
→ **[LOCAL_SETUP_CHEATSHEET.md](LOCAL_SETUP_CHEATSHEET.md)**
- Quick reference commands
- Configuration templates
- Verification commands
- Troubleshooting tips

### 📋 I want direct answers (10 minutes)
→ **[LOCAL_SETUP_ANSWERS.md](LOCAL_SETUP_ANSWERS.md)**
- Direct answers to all 6 questions
- Configuration examples
- System requirements
- Quick verification test

### 📚 I want complete details (30 minutes)
→ **[LOCAL_DEVELOPMENT_GUIDE.md](LOCAL_DEVELOPMENT_GUIDE.md)**
- Architecture overview
- Step-by-step setup
- All LLM provider options
- Comprehensive troubleshooting
- 500+ lines of detailed information

### 🎯 I want everything (reference)
→ **[LOCAL_SETUP_COMPLETE.md](LOCAL_SETUP_COMPLETE.md)**
- Complete documentation index
- All answers and guides
- Configuration templates
- Verification procedures

---

## ✅ Quick Answers to Your Questions

### 1. Local Development Setup
✅ **YES** - Docker Compose works perfectly  
✅ **NO** - No modifications needed  
✅ **YES** - Metrics work locally without Prometheus  

### 2. Local LLM Provider Support
✅ **YES** - Ollama fully supported on localhost:11434  
✅ **YES** - LM Studio and LocalAI also supported  
✅ **Minimum**: `LLM_PROVIDER`, `LLM_BASE_URL`, `LLM_MODEL`  
✅ **YES** - All features work with local LLMs  

### 3. Local Metrics Collection
✅ **YES** - Metrics collected in-memory  
✅ **YES** - JSON format available at `/api/metrics`  
✅ **NO** - Prometheus server is optional  
✅ **YES** - Just curl the endpoints  

### 4. System Requirements
- **Minimum**: 8GB RAM, 4 CPU cores, 20GB disk
- **Recommended**: 16GB RAM, 8 CPU cores, 50GB disk
- **Setup Time**: 15-30 minutes

### 5. Quick Verification Test
**Complete copy-paste guide provided** in [LOCAL_SETUP_ANSWERS.md](LOCAL_SETUP_ANSWERS.md)

### 6. Cloud Dependencies
✅ **Offline capable** with local LLM  
❌ **Requires internet**: Web search, GitHub automation, cloud LLM providers

---

## 🚀 5-Minute Quick Start

```bash
# Terminal 1: Start Ollama
ollama serve

# Terminal 2: Configure and start services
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

## 📊 Configuration Templates

### Local LLM (Ollama)
```env
LLM_PROVIDER=local
LLM_BASE_URL=http://localhost:11434
LLM_MODEL=llama2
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

---

## 🔍 Verification Commands

```bash
# Check LLM provider
curl http://localhost:3001/api/llm-info

# Check metrics (Prometheus format)
curl http://localhost:3001/metrics

# Check metrics (JSON format)
curl http://localhost:3001/api/metrics | jq

# Test chat API
curl -X POST http://localhost:3001/api/orchestrate \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Hello","context":[]}'

# Access frontend
open http://localhost:3000
```

---

## 🎯 Port Reference

| Port | Service | URL |
|------|---------|-----|
| 3000 | Frontend | http://localhost:3000 |
| 3001 | Orchestrator | http://localhost:3001 |
| 8000 | Context Engine | http://localhost:8000 |
| 11434 | Ollama | http://localhost:11434 |

---

## 📋 System Requirements

| Component | Minimum | Recommended |
|-----------|---------|-------------|
| RAM | 8 GB | 16 GB |
| CPU | 4 cores | 8 cores |
| Disk | 20 GB | 50 GB |
| Docker | 20.10 | 24.0+ |
| Node.js | 18 | 20 LTS |
| Python | 3.11 | 3.11+ |

---

## ✅ Features Status

### ✅ Works Locally (No Internet)
- Chat interface
- Code generation
- Code analysis
- Agent orchestration
- Metrics collection
- Terminal execution
- Code editor

### ❌ Requires Internet
- Web search tool
- GitHub PR automation
- Cloud LLM providers

---

## 🐳 Docker Compose Commands

```bash
docker-compose up              # Start services
docker-compose up -d           # Start in background
docker-compose down            # Stop services
docker-compose logs -f         # View logs
docker-compose build --no-cache # Rebuild
docker-compose restart orchestrator # Restart service
```

---

## 🔧 Quick Troubleshooting

### Ollama Not Running
```bash
ollama serve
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

---

## 📚 Documentation Files

| File | Purpose | Time |
|------|---------|------|
| [LOCAL_SETUP_CHEATSHEET.md](LOCAL_SETUP_CHEATSHEET.md) | Quick reference | 5 min |
| [LOCAL_SETUP_ANSWERS.md](LOCAL_SETUP_ANSWERS.md) | Direct answers | 10 min |
| [LOCAL_DEVELOPMENT_GUIDE.md](LOCAL_DEVELOPMENT_GUIDE.md) | Complete guide | 30 min |
| [LOCAL_SETUP_COMPLETE.md](LOCAL_SETUP_COMPLETE.md) | Full reference | Reference |

---

## 🎯 Next Steps

1. **Choose your documentation** based on time available
2. **Install Ollama** or choose another LLM provider
3. **Create `orchestrator/.env`** with your configuration
4. **Run `docker-compose up`**
5. **Verify** with curl commands
6. **Access** http://localhost:3000

---

## 💡 Pro Tips

- Use `LLM_PROVIDER=mock` for testing without LLM
- Use `LLM_MAX_TOKENS=1000` to reduce memory usage
- Use `ollama pull mistral` for a smaller model
- Use `docker-compose logs -f` to see real-time logs
- Use `for i in {1..10}; do curl http://localhost:3001/health; done` to generate test traffic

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

---

## 📊 Summary

| Question | Answer |
|----------|--------|
| Docker Compose support? | ✅ YES |
| Modifications needed? | ❌ NO |
| Metrics work locally? | ✅ YES |
| Ollama support? | ✅ YES |
| All features work? | ✅ YES (except web search & GitHub) |
| Offline capable? | ✅ YES (with local LLM) |
| Setup time? | 15-30 min |

---

## 🚀 Ready to Start?

**Choose your path:**

1. **Quick Start** (5 min): [LOCAL_SETUP_CHEATSHEET.md](LOCAL_SETUP_CHEATSHEET.md)
2. **Direct Answers** (10 min): [LOCAL_SETUP_ANSWERS.md](LOCAL_SETUP_ANSWERS.md)
3. **Complete Guide** (30 min): [LOCAL_DEVELOPMENT_GUIDE.md](LOCAL_DEVELOPMENT_GUIDE.md)
4. **Full Reference**: [LOCAL_SETUP_COMPLETE.md](LOCAL_SETUP_COMPLETE.md)

---

**Status**: ✅ COMPLETE AND TESTED  
**Date**: 2025-10-19  
**Version**: 1.0.0  
**Ready for Local Development**: YES

