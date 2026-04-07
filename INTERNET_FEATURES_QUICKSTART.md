# NeuroCode AI — Internet Features Quick Start

**Fast setup guide for web search and GitHub automation**

---

## 🚀 5-Minute Setup: Web Search (Free)

### Option 1: DuckDuckGo (Recommended - No API Key)

```bash
# 1. Edit orchestrator/.env
cat > orchestrator/.env << 'EOF'
PORT=3001
NODE_ENV=development
LLM_PROVIDER=local
LLM_BASE_URL=http://localhost:11434
LLM_MODEL=llama2
SEARCH_PROVIDER=duckduckgo
CONTEXT_ENGINE_URL=http://localhost:8000
EOF

# 2. Start services
docker-compose up

# 3. Test web search (in another terminal)
curl -X POST http://localhost:3001/api/search \
  -H "Content-Type: application/json" \
  -d '{"query":"TypeScript best practices"}'

# Expected: JSON with search results
```

### Option 2: Bing (Free Tier: 1,000/month)

```bash
# 1. Get API key
# Go to: https://portal.azure.com/
# Create "Bing Search APIs" resource
# Copy "Key 1" from "Keys and Endpoint"

# 2. Configure
cat > orchestrator/.env << 'EOF'
PORT=3001
NODE_ENV=development
LLM_PROVIDER=local
LLM_BASE_URL=http://localhost:11434
LLM_MODEL=llama2
SEARCH_PROVIDER=bing
BING_API_KEY=your-bing-api-key-here
CONTEXT_ENGINE_URL=http://localhost:8000
EOF

# 3. Start and test
docker-compose up
curl -X POST http://localhost:3001/api/search \
  -H "Content-Type: application/json" \
  -d '{"query":"React hooks tutorial"}'
```

### Option 3: SerpAPI (Free Tier: 100/month)

```bash
# 1. Get API key
# Go to: https://serpapi.com/
# Sign up and copy API key from dashboard

# 2. Configure
cat > orchestrator/.env << 'EOF'
PORT=3001
NODE_ENV=development
LLM_PROVIDER=local
LLM_BASE_URL=http://localhost:11434
LLM_MODEL=llama2
SEARCH_PROVIDER=serpapi
SERPAPI_KEY=your-serpapi-key-here
CONTEXT_ENGINE_URL=http://localhost:8000
EOF

# 3. Start and test
docker-compose up
curl -X POST http://localhost:3001/api/search \
  -H "Content-Type: application/json" \
  -d '{"query":"Node.js performance optimization"}'
```

---

## 🚀 5-Minute Setup: GitHub Automation

### Step 1: Create GitHub Token

```bash
# 1. Go to: https://github.com/settings/tokens
# 2. Click "Generate new token" → "Generate new token (classic)"
# 3. Name: "NeuroCode AI"
# 4. Expiration: 90 days
# 5. Select scopes:
#    ✅ repo
#    ✅ workflow
#    ✅ write:packages
# 6. Click "Generate token"
# 7. Copy the token (save it somewhere safe!)
```

### Step 2: Configure Orchestrator

```bash
cat > orchestrator/.env << 'EOF'
PORT=3001
NODE_ENV=development
LLM_PROVIDER=local
LLM_BASE_URL=http://localhost:11434
LLM_MODEL=llama2
CONTEXT_ENGINE_URL=http://localhost:8000

# GitHub Configuration
GITHUB_TOKEN=ghp_your-token-here
GITHUB_OWNER=your-username
GITHUB_REPO=your-repo-name
EOF
```

### Step 3: Verify GitHub Connection

```bash
# Test token validity
curl -H "Authorization: Bearer ghp_your-token-here" \
  https://api.github.com/user

# Expected: JSON with your GitHub user info
```

---

## 🎯 Full-Featured Configuration (Copy-Paste Ready)

### All Features Enabled (Local LLM + Web Search + GitHub)

```bash
cat > orchestrator/.env << 'EOF'
# ============================================================================
# Orchestrator
# ============================================================================
PORT=3001
NODE_ENV=development
CONTEXT_ENGINE_URL=http://localhost:8000
LOG_LEVEL=info

# ============================================================================
# LLM (Local)
# ============================================================================
LLM_PROVIDER=local
LLM_BASE_URL=http://localhost:11434
LLM_MODEL=llama2
LLM_TEMPERATURE=0.7
LLM_MAX_TOKENS=2000

# ============================================================================
# Web Search (Free - DuckDuckGo)
# ============================================================================
SEARCH_PROVIDER=duckduckgo

# ============================================================================
# GitHub Automation
# ============================================================================
GITHUB_TOKEN=ghp_your-token-here
GITHUB_OWNER=your-username
GITHUB_REPO=your-repo-name
EOF

# Start services
docker-compose up
```

---

## ✅ Verification Commands

### Test Web Search

```bash
# Test DuckDuckGo search
curl -X POST http://localhost:3001/api/search \
  -H "Content-Type: application/json" \
  -d '{"query":"Python async programming"}'

# Expected output:
# {
#   "query": "Python async programming",
#   "results": [
#     {
#       "title": "...",
#       "url": "...",
#       "snippet": "...",
#       "source": "..."
#     }
#   ],
#   "count": 5,
#   "executionTime": 1234
# }
```

### Test GitHub Connection

```bash
# Verify token
curl -H "Authorization: Bearer ghp_your-token-here" \
  https://api.github.com/user

# Expected output:
# {
#   "login": "your-username",
#   "id": 12345678,
#   "name": "Your Name",
#   ...
# }

# Verify repository access
curl -H "Authorization: Bearer ghp_your-token-here" \
  https://api.github.com/repos/your-username/your-repo

# Expected output:
# {
#   "id": 123456789,
#   "name": "your-repo",
#   "full_name": "your-username/your-repo",
#   ...
# }
```

### Test Complete Workflow

```bash
# Chat with web search enabled
curl -X POST http://localhost:3001/api/orchestrate \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Search for React hooks best practices and summarize the top 3 results",
    "context": []
  }'

# Expected: Response with web search results integrated
```

---

## 📊 Provider Comparison

| Provider | Free Tier | Cost | Setup Time | Quality |
|----------|-----------|------|-----------|---------|
| DuckDuckGo | Unlimited | Free | 1 min | Good |
| Bing | 1,000/month | $1-7/1K | 5 min | Good |
| SerpAPI | 100/month | $10-100/mo | 3 min | Excellent |
| Google | 100/day | $5/1K | 10 min | Excellent |
| Brave | Free tier | Paid | 5 min | Good |

---

## 🔧 Troubleshooting

### Web Search Not Working

```bash
# Check configuration
cat orchestrator/.env | grep SEARCH_PROVIDER

# Check logs
docker-compose logs orchestrator | grep -i search

# Restart orchestrator
docker-compose restart orchestrator

# Test again
curl -X POST http://localhost:3001/api/search \
  -H "Content-Type: application/json" \
  -d '{"query":"test"}'
```

### GitHub Token Invalid

```bash
# Verify token format (should start with ghp_)
echo $GITHUB_TOKEN

# Test token
curl -H "Authorization: Bearer YOUR_TOKEN" \
  https://api.github.com/user

# If error, regenerate token at:
# https://github.com/settings/tokens
```

### Rate Limit Exceeded

```bash
# Check which provider you're using
cat orchestrator/.env | grep SEARCH_PROVIDER

# Free tier limits:
# - DuckDuckGo: Unlimited
# - Bing: 1,000/month
# - SerpAPI: 100/month
# - Google: 100/day

# Solution: Wait for limit to reset or upgrade plan
```

---

## 📚 Detailed Guides

For more information, see:
- **[INTERNET_FEATURES_GUIDE.md](INTERNET_FEATURES_GUIDE.md)** - Complete setup guide
- **[LOCAL_DEVELOPMENT_GUIDE.md](LOCAL_DEVELOPMENT_GUIDE.md)** - Full local setup
- **[LOCAL_SETUP_ANSWERS.md](LOCAL_SETUP_ANSWERS.md)** - Answers to common questions

---

## 🎯 Next Steps

1. **Choose a web search provider** (DuckDuckGo recommended for free)
2. **Get API key** (if needed)
3. **Update `orchestrator/.env`**
4. **Run `docker-compose up`**
5. **Test with curl commands**
6. **Start using NeuroCode AI with full features!**

---

**Status**: ✅ READY TO USE  
**Date**: 2025-10-19  
**Version**: 1.0.0

