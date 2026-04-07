# NeuroCode AI — Enhancements Quick Start Guide

Get started with the two new critical enhancements in 5 minutes!

---

## 🚀 Quick Start: Multi-Provider LLM Support

### Option 1: Use OpenAI (Default)

```bash
# 1. Set your OpenAI API key
export LLM_PROVIDER=openai
export LLM_MODEL=gpt-4
export LLM_API_KEY=sk-your-key-here

# 2. Start the orchestrator
cd orchestrator && npm run dev

# 3. Verify it's working
curl http://localhost:3001/api/llm-info

# Expected response:
# {
#   "provider": "openai",
#   "model": "gpt-4",
#   "available": true
# }
```

### Option 2: Use Local LLM (Ollama)

```bash
# 1. Install Ollama (https://ollama.ai)
# 2. Start Ollama and pull a model
ollama pull llama2

# 3. Configure NeuroCode AI
export LLM_PROVIDER=local
export LLM_BASE_URL=http://localhost:11434
export LLM_MODEL=llama2

# 4. Start the orchestrator
cd orchestrator && npm run dev

# 5. Verify it's working
curl http://localhost:3001/api/llm-info
```

### Option 3: Use Anthropic Claude

```bash
# 1. Get API key from https://console.anthropic.com
# 2. Configure NeuroCode AI
export LLM_PROVIDER=anthropic
export LLM_MODEL=claude-3-opus-20240229
export LLM_API_KEY=sk-ant-your-key-here

# 3. Start the orchestrator
cd orchestrator && npm run dev

# 4. Verify it's working
curl http://localhost:3001/api/llm-info
```

### Option 4: Use Groq (Fast & Free)

```bash
# 1. Get API key from https://console.groq.com
# 2. Configure NeuroCode AI
export LLM_PROVIDER=groq
export LLM_MODEL=mixtral-8x7b-32768
export LLM_API_KEY=gsk_your-key-here

# 3. Start the orchestrator
cd orchestrator && npm run dev

# 4. Verify it's working
curl http://localhost:3001/api/llm-info
```

### Supported Providers

| Provider | Setup | Cost | Speed | Command |
|----------|-------|------|-------|---------|
| OpenAI | Easy | $ | Fast | `LLM_PROVIDER=openai` |
| Anthropic | Easy | $ | Fast | `LLM_PROVIDER=anthropic` |
| Groq | Easy | Free | Very Fast | `LLM_PROVIDER=groq` |
| xAI | Easy | Free | Fast | `LLM_PROVIDER=xai` |
| Mistral | Easy | Free | Fast | `LLM_PROVIDER=mistral` |
| Local (Ollama) | Medium | Free | Slow | `LLM_PROVIDER=local` |
| Local (LM Studio) | Medium | Free | Slow | `LLM_PROVIDER=local` |
| Local (LocalAI) | Medium | Free | Slow | `LLM_PROVIDER=local` |

---

## 📊 Quick Start: Prometheus Monitoring

### Local Monitoring (5 minutes)

```bash
# 1. Start all services
docker-compose up -d

# 2. Wait for services to start
sleep 5

# 3. Check metrics endpoints
curl http://localhost:3001/metrics
curl http://localhost:8000/metrics

# 4. Generate some traffic
curl http://localhost:3001/health
curl http://localhost:8000/health

# 5. Check metrics again
curl http://localhost:3001/api/metrics | jq '.http_requests_total'
```

### Kubernetes Monitoring (10 minutes)

```bash
# 1. Deploy Prometheus
kubectl apply -f k8s/prometheus-deployment.yaml

# 2. Deploy services
kubectl apply -f k8s/orchestrator-deployment.yaml
kubectl apply -f k8s/context-engine-deployment.yaml

# 3. Wait for pods to start
kubectl wait --for=condition=ready pod \
  -l app=prometheus \
  -n neurocode-ai \
  --timeout=300s

# 4. Port forward to Prometheus
kubectl port-forward -n neurocode-ai svc/prometheus 9090:9090

# 5. Open browser
open http://localhost:9090

# 6. Try a PromQL query
# In the Prometheus UI, type: rate(http_requests_total[5m])
```

### Useful Metrics Queries

```promql
# Request rate (requests per second)
rate(http_requests_total[5m])

# Error rate
rate(http_requests_total{status=~"5.."}[5m])

# P95 latency (in seconds)
histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))

# LLM API calls per second
rate(llm_api_calls_total[5m])

# Search operations per second
rate(search_operations_total[5m])

# Active orchestrations
active_orchestrations
```

---

## 🔧 Configuration Files

### orchestrator/.env

```env
# LLM Configuration
LLM_PROVIDER=openai              # Provider: openai, anthropic, groq, xai, mistral, local, azure-openai, mock
LLM_MODEL=gpt-4                  # Model name
LLM_API_KEY=sk-your-key-here     # API key
LLM_TEMPERATURE=0.7              # Sampling temperature (0-1)
LLM_MAX_TOKENS=2000              # Max response tokens

# For local LLMs (Ollama, LM Studio, LocalAI)
# LLM_BASE_URL=http://localhost:11434

# Other services
PORT=3001
NODE_ENV=development
CONTEXT_ENGINE_URL=http://localhost:8000
GITHUB_TOKEN=ghp_your-token-here
GOOGLE_API_KEY=your-key-here
```

### context-engine/.env

```env
PORT=8000
ENVIRONMENT=development
OPENAI_API_KEY=sk-your-key-here
FAISS_INDEX_PATH=./data/index
CHUNK_SIZE=512
CHUNK_OVERLAP=50
```

---

## 📈 Monitoring Endpoints

### Local Endpoints

```bash
# Orchestrator metrics (Prometheus format)
curl http://localhost:3001/metrics

# Orchestrator metrics (JSON format)
curl http://localhost:3001/api/metrics

# Context engine metrics (Prometheus format)
curl http://localhost:8000/metrics

# Context engine metrics (JSON format)
curl http://localhost:8000/api/metrics

# LLM provider info
curl http://localhost:3001/api/llm-info

# Health check
curl http://localhost:3001/health
curl http://localhost:8000/health
```

### Kubernetes Endpoints

```bash
# Port forward to Prometheus
kubectl port-forward -n neurocode-ai svc/prometheus 9090:9090

# Access Prometheus UI
open http://localhost:9090

# Port forward to orchestrator
kubectl port-forward -n neurocode-ai svc/orchestrator 3001:3001

# Check metrics
curl http://localhost:3001/metrics
```

---

## 🐛 Troubleshooting

### LLM Provider Not Working

```bash
# Check environment variables
echo $LLM_PROVIDER
echo $LLM_API_KEY

# Check logs
docker-compose logs orchestrator | grep -i llm

# Verify API key
curl -H "Authorization: Bearer $LLM_API_KEY" https://api.openai.com/v1/models

# Check LLM info endpoint
curl http://localhost:3001/api/llm-info
```

### Metrics Not Showing

```bash
# Check if metrics endpoint is working
curl http://localhost:3001/metrics

# Check if middleware is loaded
docker-compose logs orchestrator | grep -i metrics

# Generate some traffic
curl http://localhost:3001/health

# Check metrics again
curl http://localhost:3001/api/metrics
```

### Prometheus Can't Scrape Targets

```bash
# Check Prometheus logs
kubectl logs -n neurocode-ai prometheus-0

# Check service discovery
kubectl get endpoints -n neurocode-ai

# Check pod annotations
kubectl get pods -n neurocode-ai -o yaml | grep prometheus.io

# Verify services are running
kubectl get svc -n neurocode-ai
```

---

## 📚 Documentation

- **ENHANCEMENTS_SUMMARY.md** - Detailed feature overview
- **TESTING_GUIDE.md** - Complete testing procedures
- **DEPLOYMENT_GUIDE.md** - Production deployment guide
- **QUICK_REFERENCE.md** - Common commands and examples
- **IMPLEMENTATION_VERIFICATION.md** - Verification checklist

---

## ✅ Verification Checklist

### LLM Support
- [ ] Can switch between providers via environment variable
- [ ] Each provider returns correct `/api/llm-info` response
- [ ] Orchestration works with multiple providers
- [ ] Fallback to mock LLM on invalid config
- [ ] No breaking changes to existing code

### Monitoring
- [ ] Metrics endpoints return valid Prometheus format
- [ ] Metrics are collected for all HTTP requests
- [ ] Kubernetes annotations are present
- [ ] Prometheus can scrape all targets
- [ ] PromQL queries return valid results
- [ ] Alert rules are configured

---

## 🎯 Next Steps

1. **Choose your LLM provider** - Start with OpenAI or local Ollama
2. **Configure environment variables** - Copy from `.env.example`
3. **Start the application** - `docker-compose up -d`
4. **Verify LLM is working** - `curl http://localhost:3001/api/llm-info`
5. **Check metrics** - `curl http://localhost:3001/metrics`
6. **Deploy to Kubernetes** - Follow DEPLOYMENT_GUIDE.md
7. **Set up Prometheus** - `kubectl apply -f k8s/prometheus-deployment.yaml`
8. **Monitor in Prometheus UI** - `kubectl port-forward svc/prometheus 9090:9090`

---

## 💡 Pro Tips

### Switching Providers Quickly
```bash
# Just change the environment variable and restart
export LLM_PROVIDER=anthropic
npm run dev
```

### Testing with Mock LLM
```bash
# Use mock LLM for testing without API keys
export LLM_PROVIDER=mock
npm run dev
```

### Monitoring Performance
```bash
# Watch metrics in real-time
watch -n 1 'curl -s http://localhost:3001/api/metrics | jq ".http_requests_total"'
```

### Local LLM Performance
```bash
# Ollama is fast for local development
# Pull multiple models for comparison
ollama pull llama2
ollama pull mistral
ollama pull neural-chat
```

---

## 🚀 Production Deployment

```bash
# 1. Build Docker images
docker build -t neurocode-ai/orchestrator:latest orchestrator/
docker build -t neurocode-ai/context-engine:latest context-engine/

# 2. Push to registry
docker push neurocode-ai/orchestrator:latest
docker push neurocode-ai/context-engine:latest

# 3. Deploy to Kubernetes
kubectl apply -f k8s/

# 4. Verify deployment
kubectl get pods -n neurocode-ai
kubectl get svc -n neurocode-ai

# 5. Access Prometheus
kubectl port-forward -n neurocode-ai svc/prometheus 9090:9090
```

---

**Ready to get started? Pick your LLM provider and run the commands above!** 🎉

