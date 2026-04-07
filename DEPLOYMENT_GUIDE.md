# NeuroCode AI — Production Deployment Guide

## Prerequisites

- Kubernetes cluster (1.24+)
- kubectl configured
- Docker registry access
- Domain name (for Ingress)
- SSL certificate (Let's Encrypt)

---

## Local Development Setup

### 1. Clone Repository
```bash
git clone https://github.com/yourusername/neurocode-ai.git
cd neurocode-ai
```

### 2. Install Dependencies
```bash
# Frontend
cd frontend && npm install && cd ..

# Orchestrator
cd orchestrator && npm install && cd ..

# Context Engine
cd context-engine && pip install -r requirements.txt && cd ..
```

### 3. Configure Environment
```bash
# Copy example files
cp frontend/.env.example frontend/.env.local
cp orchestrator/.env.example orchestrator/.env
cp context-engine/.env.example context-engine/.env

# Edit with your API keys
nano orchestrator/.env
```

### 4. Run Locally
```bash
# Using Docker Compose
docker-compose up -d

# Or run individually
cd frontend && npm run dev
cd orchestrator && npm run dev
cd context-engine && python app.py
```

---

## LLM Provider Configuration

### Supported Providers

NeuroCode AI supports multiple LLM providers for maximum flexibility:

| Provider | Setup Complexity | Cost | Speed | Best For |
|----------|------------------|------|-------|----------|
| OpenAI | Easy | Moderate | Fast | Production, GPT-4 |
| Anthropic Claude | Easy | Moderate | Fast | Production, Claude models |
| Groq | Easy | Low | Very Fast | Speed-critical applications |
| xAI Grok | Easy | Low | Fast | Real-time reasoning |
| Mistral | Easy | Low | Fast | Cost-effective production |
| Local (Ollama) | Medium | Free | Slow | Privacy, offline, development |
| Local (LM Studio) | Medium | Free | Slow | Privacy, offline, development |
| Local (LocalAI) | Medium | Free | Slow | Privacy, offline, development |

### Configuration Examples

#### OpenAI (Default)
```bash
# orchestrator/.env
LLM_PROVIDER=openai
LLM_MODEL=gpt-4
LLM_API_KEY=sk-your-key-here
LLM_TEMPERATURE=0.7
LLM_MAX_TOKENS=2000
```

#### Anthropic Claude
```bash
# orchestrator/.env
LLM_PROVIDER=anthropic
LLM_MODEL=claude-3-opus-20240229
LLM_API_KEY=sk-ant-your-key-here
```

#### Groq (Fast Inference)
```bash
# orchestrator/.env
LLM_PROVIDER=groq
LLM_MODEL=mixtral-8x7b-32768
LLM_API_KEY=gsk_your-key-here
```

#### Local LLM with Ollama
```bash
# First, install and run Ollama
# https://ollama.ai

# Pull a model
ollama pull llama2
ollama pull mistral

# orchestrator/.env
LLM_PROVIDER=local
LLM_BASE_URL=http://localhost:11434
LLM_MODEL=llama2
```

#### Local LLM with LM Studio
```bash
# Download LM Studio: https://lmstudio.ai
# Load a model and start the server on port 1234

# orchestrator/.env
LLM_PROVIDER=local
LLM_BASE_URL=http://localhost:1234
LLM_MODEL=mistral
```

#### Local LLM with LocalAI
```bash
# Docker setup
docker run -p 8080:8080 -e DEBUG=true localai/localai:latest

# orchestrator/.env
LLM_PROVIDER=local
LLM_BASE_URL=http://localhost:8080
LLM_MODEL=gpt-3.5-turbo
```

#### Azure OpenAI
```bash
# orchestrator/.env
LLM_PROVIDER=azure-openai
LLM_BASE_URL=https://your-resource.openai.azure.com
LLM_MODEL=gpt-4
LLM_API_KEY=your-azure-api-key
```

### Troubleshooting LLM Connection Issues

**Issue: "LLM provider not available"**
- Verify API key is set correctly
- Check network connectivity to API endpoint
- For local LLMs, ensure service is running on correct port

**Issue: "Connection timeout"**
- Increase timeout in code if needed
- Check firewall rules
- Verify endpoint URL is correct

**Issue: "Rate limit exceeded"**
- Implement request queuing
- Use a provider with higher rate limits
- Consider using local LLM for development

---

## Monitoring and Observability

### Prometheus Metrics

NeuroCode AI exposes comprehensive Prometheus metrics for monitoring:

#### Orchestrator Metrics
- `http_requests_total` - Total HTTP requests by method, path, and status
- `http_request_duration_seconds` - HTTP request latency histogram
- `agent_execution_duration_seconds` - Agent execution time by agent
- `llm_api_calls_total` - Total LLM API calls by provider
- `llm_api_errors_total` - Total LLM API errors by provider
- `active_orchestrations` - Number of active orchestrations

#### Context Engine Metrics
- `http_requests_total` - Total HTTP requests
- `http_request_duration_seconds` - HTTP request latency
- `index_operations_total` - Total indexing operations
- `search_operations_total` - Total search operations
- `search_duration_seconds` - Search operation latency
- `indexed_files_total` - Total indexed files

### Local Metrics Testing

```bash
# Test orchestrator metrics endpoint
curl http://localhost:3001/metrics

# Test context engine metrics endpoint
curl http://localhost:8000/metrics

# Get JSON format metrics
curl http://localhost:3001/api/metrics
curl http://localhost:8000/api/metrics
```

### Kubernetes Prometheus Deployment

#### 1. Deploy Prometheus
```bash
kubectl apply -f k8s/prometheus-deployment.yaml
```

#### 2. Access Prometheus UI
```bash
# Port forward to local machine
kubectl port-forward -n neurocode-ai svc/prometheus 9090:9090

# Open browser
open http://localhost:9090
```

#### 3. Example PromQL Queries

**Request Rate (requests per second)**
```promql
rate(http_requests_total[5m])
```

**Error Rate**
```promql
rate(http_requests_total{status=~"5.."}[5m])
```

**P95 Latency**
```promql
histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))
```

**Average Agent Execution Time**
```promql
rate(agent_execution_duration_seconds_sum[5m]) / rate(agent_execution_duration_seconds_count[5m])
```

**LLM API Call Rate**
```promql
rate(llm_api_calls_total[5m])
```

**LLM Error Rate**
```promql
rate(llm_api_errors_total[5m]) / rate(llm_api_calls_total[5m])
```

### Grafana Dashboards (Optional)

For advanced visualization, set up Grafana:

```bash
# Deploy Grafana
kubectl create deployment grafana --image=grafana/grafana -n neurocode-ai
kubectl expose deployment grafana --port=3000 -n neurocode-ai

# Port forward
kubectl port-forward -n neurocode-ai svc/grafana 3000:3000

# Access at http://localhost:3000 (default: admin/admin)
# Add Prometheus data source: http://prometheus:9090
```

---

## Kubernetes Deployment

### 1. Create Namespace
```bash
kubectl apply -f k8s/namespace.yaml
```

### 2. Configure Secrets
```bash
# Edit k8s/secrets.yaml with your actual values
nano k8s/secrets.yaml

# Apply secrets
kubectl apply -f k8s/secrets.yaml
```

### 3. Deploy Services
```bash
# Deploy context engine (requires persistent storage)
kubectl apply -f k8s/context-engine-deployment.yaml

# Deploy orchestrator
kubectl apply -f k8s/orchestrator-deployment.yaml

# Deploy frontend
kubectl apply -f k8s/frontend-deployment.yaml
```

### 4. Verify Deployments
```bash
# Check pod status
kubectl get pods -n neurocode-ai

# Check services
kubectl get svc -n neurocode-ai

# Check ingress
kubectl get ingress -n neurocode-ai
```

### 5. Monitor Logs
```bash
# Orchestrator logs
kubectl logs -n neurocode-ai -l app=orchestrator -f

# Context engine logs
kubectl logs -n neurocode-ai -l app=context-engine -f

# Frontend logs
kubectl logs -n neurocode-ai -l app=frontend -f
```

---

## Monitoring Setup

### 1. Install Prometheus
```bash
kubectl apply -f k8s/prometheus-config.yaml

# Create Prometheus deployment
kubectl apply -f - <<EOF
apiVersion: apps/v1
kind: Deployment
metadata:
  name: prometheus
  namespace: neurocode-ai
spec:
  replicas: 1
  selector:
    matchLabels:
      app: prometheus
  template:
    metadata:
      labels:
        app: prometheus
    spec:
      containers:
      - name: prometheus
        image: prom/prometheus:latest
        ports:
        - containerPort: 9090
        volumeMounts:
        - name: config
          mountPath: /etc/prometheus
        - name: rules
          mountPath: /etc/prometheus/rules
      volumes:
      - name: config
        configMap:
          name: prometheus-config
      - name: rules
        configMap:
          name: prometheus-rules
EOF
```

### 2. Access Prometheus
```bash
# Port forward
kubectl port-forward -n neurocode-ai svc/prometheus 9090:9090

# Open browser
open http://localhost:9090
```

---

## CI/CD Pipeline

### 1. GitHub Actions Setup
The `.github/workflows/ci-cd.yml` file includes:
- Frontend linting and build
- Orchestrator linting and build
- Context engine linting
- Docker image building and pushing
- Security scanning with Trivy
- Automated deployment

### 2. Configure Secrets in GitHub
```bash
# Go to Settings → Secrets and variables → Actions
# Add:
- REGISTRY_USERNAME
- REGISTRY_PASSWORD
- DOCKER_REGISTRY_URL
```

### 3. Trigger Deployment
```bash
# Push to main branch to trigger production deployment
git push origin main

# Push to develop branch to trigger staging deployment
git push origin develop
```

---

## Security Hardening

### 1. Network Policies
```bash
kubectl apply -f - <<EOF
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: neurocode-network-policy
  namespace: neurocode-ai
spec:
  podSelector: {}
  policyTypes:
  - Ingress
  - Egress
  ingress:
  - from:
    - namespaceSelector:
        matchLabels:
          name: neurocode-ai
  egress:
  - to:
    - namespaceSelector:
        matchLabels:
          name: neurocode-ai
  - to:
    - podSelector: {}
    ports:
    - protocol: TCP
      port: 53
    - protocol: UDP
      port: 53
EOF
```

### 2. Pod Security Policy
```bash
kubectl apply -f - <<EOF
apiVersion: policy/v1beta1
kind: PodSecurityPolicy
metadata:
  name: neurocode-psp
spec:
  privileged: false
  allowPrivilegeEscalation: false
  requiredDropCapabilities:
  - ALL
  volumes:
  - 'configMap'
  - 'emptyDir'
  - 'projected'
  - 'secret'
  - 'downwardAPI'
  - 'persistentVolumeClaim'
  hostNetwork: false
  hostIPC: false
  hostPID: false
  runAsUser:
    rule: 'MustRunAsNonRoot'
  seLinux:
    rule: 'MustRunAs'
    seLinuxOptions:
      level: "s0:c123,c456"
  fsGroup:
    rule: 'MustRunAs'
    ranges:
    - min: 1
      max: 65535
  readOnlyRootFilesystem: false
EOF
```

### 3. RBAC Configuration
```bash
kubectl apply -f - <<EOF
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: neurocode-role
  namespace: neurocode-ai
rules:
- apiGroups: [""]
  resources: ["pods", "services"]
  verbs: ["get", "list", "watch"]
- apiGroups: [""]
  resources: ["configmaps", "secrets"]
  verbs: ["get"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: neurocode-rolebinding
  namespace: neurocode-ai
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: neurocode-role
subjects:
- kind: ServiceAccount
  name: default
  namespace: neurocode-ai
EOF
```

---

## Scaling

### 1. Manual Scaling
```bash
# Scale orchestrator
kubectl scale deployment orchestrator -n neurocode-ai --replicas=5

# Scale context engine
kubectl scale deployment context-engine -n neurocode-ai --replicas=3

# Scale frontend
kubectl scale deployment frontend -n neurocode-ai --replicas=5
```

### 2. Auto-scaling
HPA (Horizontal Pod Autoscaler) is configured in deployment files:
- Orchestrator: 2-10 replicas based on CPU/memory
- Context Engine: 1-5 replicas based on CPU
- Frontend: 2-10 replicas based on CPU

---

## Backup & Recovery

### 1. Backup Persistent Data
```bash
# Backup context engine data
kubectl exec -n neurocode-ai -it \
  $(kubectl get pod -n neurocode-ai -l app=context-engine -o jsonpath='{.items[0].metadata.name}') \
  -- tar czf /tmp/backup.tar.gz /app/data

# Copy backup locally
kubectl cp neurocode-ai/context-engine-pod:/tmp/backup.tar.gz ./backup.tar.gz
```

### 2. Restore from Backup
```bash
# Copy backup to pod
kubectl cp ./backup.tar.gz neurocode-ai/context-engine-pod:/tmp/backup.tar.gz

# Extract backup
kubectl exec -n neurocode-ai -it context-engine-pod \
  -- tar xzf /tmp/backup.tar.gz -C /
```

---

## Troubleshooting

### Pod Not Starting
```bash
# Check pod status
kubectl describe pod -n neurocode-ai <pod-name>

# Check logs
kubectl logs -n neurocode-ai <pod-name>

# Check events
kubectl get events -n neurocode-ai
```

### Service Not Accessible
```bash
# Check service
kubectl get svc -n neurocode-ai

# Test connectivity
kubectl run -it --rm debug --image=busybox --restart=Never -- \
  wget -O- http://orchestrator:3001/health
```

### High Memory Usage
```bash
# Check resource usage
kubectl top pods -n neurocode-ai

# Increase limits in deployment
kubectl set resources deployment orchestrator -n neurocode-ai \
  --limits=memory=1Gi,cpu=1000m
```

---

## Maintenance

### 1. Update Deployments
```bash
# Update image
kubectl set image deployment/orchestrator \
  orchestrator=ghcr.io/neurocode-ai/orchestrator:v2.0 \
  -n neurocode-ai

# Check rollout status
kubectl rollout status deployment/orchestrator -n neurocode-ai
```

### 2. Rollback
```bash
# Rollback to previous version
kubectl rollout undo deployment/orchestrator -n neurocode-ai

# Check rollout history
kubectl rollout history deployment/orchestrator -n neurocode-ai
```

### 3. Clean Up
```bash
# Delete all resources
kubectl delete namespace neurocode-ai

# Or delete specific resources
kubectl delete deployment -n neurocode-ai --all
kubectl delete service -n neurocode-ai --all
```

---

## Production Checklist

- [ ] Secrets configured in Kubernetes
- [ ] Persistent volumes created
- [ ] Ingress configured with SSL
- [ ] Monitoring and alerting set up
- [ ] Backup strategy implemented
- [ ] Network policies applied
- [ ] RBAC configured
- [ ] Resource limits set
- [ ] Health checks configured
- [ ] Logging aggregation set up
- [ ] CI/CD pipeline tested
- [ ] Disaster recovery plan documented

---

## Support

For issues or questions:
1. Check logs: `kubectl logs -n neurocode-ai <pod-name>`
2. Check events: `kubectl get events -n neurocode-ai`
3. Review monitoring: `http://prometheus:9090`
4. Check GitHub issues: https://github.com/yourusername/neurocode-ai/issues

