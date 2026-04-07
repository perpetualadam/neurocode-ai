# 🌐 NeuroCode AI — Internet Features Configuration

**Complete guide for enabling web search and GitHub automation in local development**

---

## 📖 Choose Your Documentation

### ⭐ I want to get started in 5 minutes
→ **[INTERNET_FEATURES_QUICKSTART.md](INTERNET_FEATURES_QUICKSTART.md)**
- Copy-paste ready commands
- 5-minute setup for each provider
- Verification commands included

### 📚 I want complete setup instructions
→ **[INTERNET_FEATURES_GUIDE.md](INTERNET_FEATURES_GUIDE.md)**
- Detailed setup for all providers
- Cost breakdown and free tier limits
- Configuration templates
- Comprehensive troubleshooting

### ✅ I want to test everything
→ **[INTERNET_FEATURES_TESTING.md](INTERNET_FEATURES_TESTING.md)**
- Testing procedures for all providers
- Integration testing
- Performance testing
- Troubleshooting procedures

### 📋 I want an overview
→ **[INTERNET_FEATURES_SUMMARY.md](INTERNET_FEATURES_SUMMARY.md)**
- Summary of all options
- Cost comparison
- Getting started steps
- Quick reference

### 🗂️ I want a complete index
→ **[INTERNET_FEATURES_INDEX.md](INTERNET_FEATURES_INDEX.md)**
- Navigation guide
- Learning paths
- Quick reference
- Support information

---

## 🚀 Quick Start (5 Minutes)

### Step 1: Choose Web Search Provider

**Free (Recommended):**
```bash
SEARCH_PROVIDER=duckduckgo
```

**Free Tier (1,000/month):**
```bash
SEARCH_PROVIDER=bing
BING_API_KEY=your-key-here
```

**Free Tier (100/month):**
```bash
SEARCH_PROVIDER=serpapi
SERPAPI_KEY=your-key-here
```

### Step 2: Create GitHub Token (Optional)

```bash
# Go to: https://github.com/settings/tokens
# Create token with scopes: repo, workflow, write:packages
# Copy token
```

### Step 3: Configure orchestrator/.env

```bash
cat > orchestrator/.env << 'EOF'
PORT=3001
NODE_ENV=development
LLM_PROVIDER=local
LLM_BASE_URL=http://localhost:11434
LLM_MODEL=llama2
SEARCH_PROVIDER=duckduckgo
GITHUB_TOKEN=ghp_your-token-here
GITHUB_OWNER=your-username
GITHUB_REPO=your-repo-name
CONTEXT_ENGINE_URL=http://localhost:8000
EOF
```

### Step 4: Start Services

```bash
docker-compose up
```

### Step 5: Verify

```bash
# Test web search
curl -X POST http://localhost:3001/api/search \
  -H "Content-Type: application/json" \
  -d '{"query":"TypeScript best practices"}'

# Test GitHub
curl -H "Authorization: Bearer ghp_your-token-here" \
  https://api.github.com/user
```

---

## 🌐 Web Search Providers

### Free Options

| Provider | Free Tier | Setup | API Key | Quality |
|----------|-----------|-------|---------|---------|
| **DuckDuckGo** | Unlimited | 1 min | NO | Good |
| **Bing** | 1,000/month | 5 min | YES | Good |
| **SerpAPI** | 100/month | 3 min | YES | Excellent |

### Premium Options

| Provider | Free Tier | Cost | Setup | Quality |
|----------|-----------|------|-------|---------|
| **Google** | 100/day | $5/1K | 10 min | Excellent |
| **Brave** | Free tier | Paid | 5 min | Good |

---

## 🔐 GitHub Automation

### Setup (5 Minutes)

1. **Create Token**
   - Go to: https://github.com/settings/tokens
   - Select scopes: repo, workflow, write:packages
   - Copy token

2. **Configure**
   ```env
   GITHUB_TOKEN=ghp_your-token-here
   GITHUB_OWNER=your-username
   GITHUB_REPO=your-repo-name
   ```

3. **Verify**
   ```bash
   curl -H "Authorization: Bearer $GITHUB_TOKEN" \
     https://api.github.com/user
   ```

### Capabilities

✅ Create pull requests  
✅ Post comments on issues/PRs  
✅ List and manage PRs  
✅ Full GitHub API integration

---

## 📋 Configuration Templates

### Template 1: Full-Featured (Recommended)
```env
PORT=3001
NODE_ENV=development
LLM_PROVIDER=local
LLM_BASE_URL=http://localhost:11434
LLM_MODEL=llama2
SEARCH_PROVIDER=duckduckgo
GITHUB_TOKEN=ghp_your-token-here
GITHUB_OWNER=your-username
GITHUB_REPO=your-repo-name
CONTEXT_ENGINE_URL=http://localhost:8000
```

### Template 2: Cloud LLM + Internet
```env
PORT=3001
NODE_ENV=development
LLM_PROVIDER=openai
LLM_MODEL=gpt-4
LLM_API_KEY=sk-your-key-here
SEARCH_PROVIDER=google
GOOGLE_API_KEY=your-key-here
GOOGLE_SEARCH_ENGINE_ID=your-id-here
GITHUB_TOKEN=ghp_your-token-here
GITHUB_OWNER=your-username
GITHUB_REPO=your-repo-name
CONTEXT_ENGINE_URL=http://localhost:8000
```

### Template 3: Offline-Only
```env
PORT=3001
NODE_ENV=development
LLM_PROVIDER=local
LLM_BASE_URL=http://localhost:11434
LLM_MODEL=llama2
SEARCH_PROVIDER=mock
CONTEXT_ENGINE_URL=http://localhost:8000
```

### Template 4: Hybrid (Local LLM + Free Web Search)
```env
PORT=3001
NODE_ENV=development
LLM_PROVIDER=local
LLM_BASE_URL=http://localhost:11434
LLM_MODEL=llama2
SEARCH_PROVIDER=duckduckgo
CONTEXT_ENGINE_URL=http://localhost:8000
```

---

## ✅ Verification Commands

### Web Search
```bash
curl -X POST http://localhost:3001/api/search \
  -H "Content-Type: application/json" \
  -d '{"query":"TypeScript best practices"}'
```

### GitHub
```bash
curl -H "Authorization: Bearer ghp_your-token-here" \
  https://api.github.com/user
```

### Complete Workflow
```bash
curl -X POST http://localhost:3001/api/orchestrate \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Search for React hooks best practices",
    "context": []
  }'
```

---

## 📊 Cost Comparison

| Provider | Free Tier | Monthly Cost | Best For |
|----------|-----------|--------------|----------|
| DuckDuckGo | Unlimited | Free | Free, unlimited |
| Bing | 1,000/month | $1-7 | Budget-conscious |
| SerpAPI | 100/month | $10-100 | Quality results |
| Google | 100/day | $5/1K | Best quality |
| Brave | Free tier | Paid | Privacy-focused |
| GitHub | Unlimited | Free | PR automation |

---

## 🔧 Quick Troubleshooting

### Web Search Not Working
```bash
# Check configuration
cat orchestrator/.env | grep SEARCH_PROVIDER

# Check logs
docker-compose logs orchestrator | grep -i search

# Restart
docker-compose restart orchestrator
```

### GitHub Token Invalid
```bash
# Verify token format
echo $GITHUB_TOKEN

# Test token
curl -H "Authorization: Bearer $GITHUB_TOKEN" \
  https://api.github.com/user

# Regenerate at: https://github.com/settings/tokens
```

### Rate Limit Exceeded
```bash
# Check provider limits
# DuckDuckGo: Unlimited
# Bing: 1,000/month
# SerpAPI: 100/month
# Google: 100/day

# Wait for reset or upgrade plan
```

---

## 📚 Documentation Files

| File | Purpose | Time |
|------|---------|------|
| [INTERNET_FEATURES_QUICKSTART.md](INTERNET_FEATURES_QUICKSTART.md) | Fast setup | 5 min |
| [INTERNET_FEATURES_GUIDE.md](INTERNET_FEATURES_GUIDE.md) | Complete setup | 30 min |
| [INTERNET_FEATURES_TESTING.md](INTERNET_FEATURES_TESTING.md) | Testing guide | 20 min |
| [INTERNET_FEATURES_SUMMARY.md](INTERNET_FEATURES_SUMMARY.md) | Overview | 15 min |
| [INTERNET_FEATURES_INDEX.md](INTERNET_FEATURES_INDEX.md) | Navigation | 10 min |

---

## 🎯 Next Steps

1. **Choose your documentation** based on available time
2. **Select a web search provider** (DuckDuckGo recommended)
3. **Get API keys** (if needed)
4. **Create GitHub token** (optional)
5. **Update orchestrator/.env**
6. **Run `docker-compose up`**
7. **Verify with curl commands**
8. **Start using NeuroCode AI with full features!**

---

## ✨ Features Enabled

✅ **Web Search** - 6 providers (1 free unlimited)  
✅ **GitHub Automation** - PR creation and management  
✅ **Metrics** - All features tracked  
✅ **Local LLM** - Ollama, LM Studio, LocalAI  
✅ **Offline Capable** - With local LLM  

---

**Status**: ✅ COMPLETE AND PRODUCTION-READY  
**Date**: 2025-10-19  
**Version**: 1.0.0

**Start with**: [INTERNET_FEATURES_QUICKSTART.md](INTERNET_FEATURES_QUICKSTART.md)

