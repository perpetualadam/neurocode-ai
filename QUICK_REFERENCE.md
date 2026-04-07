# NeuroCode AI — Quick Reference Guide

## 🚀 Getting Started (5 minutes)

### Start with Docker Compose
```bash
git clone https://github.com/yourusername/neurocode-ai.git
cd neurocode-ai
cp orchestrator/.env.example orchestrator/.env
docker-compose up -d
open http://localhost:3000
```

### Services
- **Frontend:** http://localhost:3000
- **Orchestrator:** http://localhost:3001
- **Context Engine:** http://localhost:8000

---

## 📁 Key Files

| File | Purpose |
|------|---------|
| `frontend/app/page.tsx` | Main dashboard |
| `orchestrator/src/index.ts` | Express server |
| `context-engine/app.py` | FastAPI app |
| `docker-compose.yml` | Local setup |
| `k8s/` | Production deployment |

---

## 🔌 Common API Calls

### Orchestrate Code
```bash
curl -X POST http://localhost:3001/api/orchestrate \
  -H "Content-Type: application/json" \
  -d '{"objective": "Create a hello world function"}'
```

### Review Code
```bash
curl -X POST http://localhost:3001/api/comprehensive-review \
  -H "Content-Type: application/json" \
  -d '{"code": "function hello() { console.log(\"hi\"); }", "language": "javascript"}'
```

### Search Code
```bash
curl -X POST http://localhost:8000/api/search \
  -H "Content-Type: application/json" \
  -d '{"query": "authentication", "topK": 5}'
```

### Get LLM Info
```bash
curl http://localhost:3001/api/llm-info
```

### Get Metrics (JSON)
```bash
curl http://localhost:3001/api/metrics
curl http://localhost:8000/api/metrics
```

### Get Metrics (Prometheus)
```bash
curl http://localhost:3001/metrics
curl http://localhost:8000/metrics
```

---

## 🧠 Agents

| Agent | Purpose |
|-------|---------|
| Planner | Creates execution plans |
| Coder | Generates code |
| Reviewer | Reviews code quality |
| Doc Writer | Generates documentation |
| Planner-Tuner | Adaptive planning |
| Self-Reviewer | Comprehensive review |

---

## 🛠️ Tools

| Tool | Usage |
|------|-------|
| read_file | Read file content |
| write_file | Create/modify files |
| run_command | Execute commands |
| vector_search | Search codebase |
| web_search | Search the web |
| create_pr | Create GitHub PRs |

---

## 📊 Environment Variables

### Orchestrator (.env) - LLM Providers

**OpenAI (Default)**
```env
LLM_PROVIDER=openai
LLM_MODEL=gpt-4
LLM_API_KEY=sk-...
```

**Anthropic Claude**
```env
LLM_PROVIDER=anthropic
LLM_MODEL=claude-3-opus-20240229
LLM_API_KEY=sk-ant-...
```

**Groq**
```env
LLM_PROVIDER=groq
LLM_MODEL=mixtral-8x7b-32768
LLM_API_KEY=gsk_...
```

**Local LLM (Ollama)**
```env
LLM_PROVIDER=local
LLM_BASE_URL=http://localhost:11434
LLM_MODEL=llama2
```

**Local LLM (LM Studio)**
```env
LLM_PROVIDER=local
LLM_BASE_URL=http://localhost:1234
LLM_MODEL=mistral
```

### Other Services
```env
GITHUB_TOKEN=ghp_...
GOOGLE_API_KEY=...
CONTEXT_ENGINE_URL=http://localhost:8000
```

### Context Engine (.env)
```env
OPENAI_API_KEY=sk-...
FAISS_INDEX_PATH=./data/index
```

---

## 🐳 Docker Commands

```bash
# Start services
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f orchestrator

# Rebuild images
docker-compose build
```

---

## ☸️ Kubernetes Commands

```bash
# Deploy
kubectl apply -f k8s/

# Check status
kubectl get pods -n neurocode-ai

# View logs
kubectl logs -n neurocode-ai -l app=orchestrator

# Port forward
kubectl port-forward -n neurocode-ai svc/orchestrator 3001:3001
```

---

## 🧪 Testing

```bash
# Frontend
cd frontend && npm test

# Orchestrator
cd orchestrator && npm test

# Context Engine
cd context-engine && pytest
```

---

## 📚 Documentation

- **README.md** - Overview
- **PHASE1_SUMMARY.md** - MVP details
- **PHASE2_SUMMARY.md** - Intelligence
- **PHASE3_SUMMARY.md** - Learning
- **PHASE4_SUMMARY.md** - Production
- **DEPLOYMENT_GUIDE.md** - Deployment
- **COMPLETE_SUMMARY.md** - Full summary

---

## 🔒 Security

### RBAC Roles
- **Admin** - Full access
- **Developer** - Read/write code
- **Reviewer** - Read code, write reviews
- **Viewer** - Read-only

### Secrets
- OPENAI_API_KEY
- GITHUB_TOKEN
- GOOGLE_API_KEY
- JWT_SECRET

---

## 📈 Performance

| Operation | Time |
|-----------|------|
| Code generation | 5-10s |
| Code review | 5-10s |
| Memory search | 50ms |
| API response | <500ms |
| Trace analysis | 100ms |

---

## 📊 Monitoring

### Check Metrics Locally
```bash
# Orchestrator metrics (Prometheus format)
curl http://localhost:3001/metrics

# Context engine metrics (Prometheus format)
curl http://localhost:8000/metrics

# Metrics as JSON
curl http://localhost:3001/api/metrics
curl http://localhost:8000/api/metrics
```

### Prometheus in Kubernetes
```bash
# Deploy Prometheus
kubectl apply -f k8s/prometheus-deployment.yaml

# Port forward
kubectl port-forward -n neurocode-ai svc/prometheus 9090:9090

# Access at http://localhost:9090
```

### Example PromQL Queries
```promql
# Request rate
rate(http_requests_total[5m])

# Error rate
rate(http_requests_total{status=~"5.."}[5m])

# P95 latency
histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))

# LLM API calls
rate(llm_api_calls_total[5m])
```

## 🐛 Troubleshooting

### Services not starting
```bash
docker-compose logs
docker-compose down && docker-compose up -d
```

### API not responding
```bash
curl http://localhost:3001/health
curl http://localhost:8000/health
```

### LLM provider not available
```bash
# Check LLM info
curl http://localhost:3001/api/llm-info

# Verify API key is set
echo $LLM_API_KEY
```

### Memory issues
```bash
docker stats
docker-compose down
```

### Kubernetes issues
```bash
kubectl describe pod -n neurocode-ai <pod-name>
kubectl logs -n neurocode-ai <pod-name>
```

---

## 🔗 Useful Links

- **GitHub:** https://github.com/yourusername/neurocode-ai
- **OpenAI API:** https://platform.openai.com/docs
- **GitHub API:** https://docs.github.com/en/rest
- **Kubernetes:** https://kubernetes.io/docs
- **Next.js:** https://nextjs.org/docs
- **FastAPI:** https://fastapi.tiangolo.com

---

## 💡 Tips

1. **Use mock LLM** - Set OPENAI_API_KEY to empty for testing
2. **Check logs** - Always check logs first for errors
3. **Health checks** - Use /health endpoints to verify services
4. **Port forwarding** - Use kubectl port-forward for Kubernetes access
5. **Environment files** - Copy .example files and customize

---

## 📞 Support

- **Issues:** GitHub Issues
- **Docs:** See documentation files
- **Email:** support@neurocode-ai.com

---

**NeuroCode AI Quick Reference** 🚀

