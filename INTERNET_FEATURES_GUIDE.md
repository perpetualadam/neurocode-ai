# NeuroCode AI — Internet-Dependent Features Configuration Guide

**Complete guide for enabling web search and GitHub automation in local development**

---

## Table of Contents

1. [Web Search Configuration](#web-search-configuration)
2. [GitHub Automation Configuration](#github-automation-configuration)
3. [Configuration Templates](#configuration-templates)
4. [Verification and Testing](#verification-and-testing)
5. [Troubleshooting](#troubleshooting)

---

## Web Search Configuration

### Overview

NeuroCode AI supports multiple web search providers with different pricing models:

| Provider | Free Tier | Cost | Speed | Quality | Setup |
|----------|-----------|------|-------|---------|-------|
| **DuckDuckGo** | ✅ Unlimited | Free | Fast | Good | Easy |
| **Bing** | ✅ 1,000/month | $1-7/1K | Fast | Good | Medium |
| **SerpAPI** | ✅ 100/month | $10-100/mo | Fast | Excellent | Easy |
| **Brave** | ✅ Free tier | Paid | Fast | Good | Medium |
| **Google** | ✅ 100/day | $5/1K | Fast | Excellent | Medium |
| **Mock** | ✅ Unlimited | Free | Instant | Mock | None |

### Option 1: DuckDuckGo (Recommended for Free)

**Advantages:**
- ✅ Completely free
- ✅ No API key required
- ✅ No rate limits
- ✅ Privacy-focused
- ✅ Instant Answer API available

**Disadvantages:**
- ❌ Limited result quality compared to Google
- ❌ No advanced search operators

**Setup Instructions:**

```bash
# 1. No API key needed - just configure the provider
cat > orchestrator/.env << 'EOF'
SEARCH_PROVIDER=duckduckgo
EOF

# 2. Verify DuckDuckGo is working
curl -X POST http://localhost:3001/api/search \
  -H "Content-Type: application/json" \
  -d '{"query":"TypeScript best practices"}'
```

**Expected Output:**
```json
{
  "query": "TypeScript best practices",
  "results": [
    {
      "title": "TypeScript Best Practices",
      "url": "https://...",
      "snippet": "...",
      "source": "..."
    }
  ],
  "count": 5,
  "executionTime": 1200
}
```

### Option 2: Bing Web Search API (Free Tier: 1,000/month)

**Advantages:**
- ✅ 1,000 free queries per month
- ✅ Good result quality
- ✅ Fast responses
- ✅ Easy setup

**Disadvantages:**
- ❌ Limited free tier
- ❌ Paid after free tier ($1-7 per 1,000 queries)

**Setup Instructions:**

#### Step 1: Create Bing Search API Key

```bash
# 1. Go to Azure Portal
# https://portal.azure.com/

# 2. Create a new resource:
#    - Search for "Bing Search APIs"
#    - Click "Create"
#    - Select pricing tier (Free = 1,000 queries/month)
#    - Click "Create"

# 3. Go to "Keys and Endpoint"
# 4. Copy "Key 1" or "Key 2"
```

#### Step 2: Configure Orchestrator

```bash
cat > orchestrator/.env << 'EOF'
SEARCH_PROVIDER=bing
BING_API_KEY=your-bing-api-key-here
EOF
```

#### Step 3: Verify Configuration

```bash
# Test Bing search
curl -X POST http://localhost:3001/api/search \
  -H "Content-Type: application/json" \
  -d '{"query":"React hooks tutorial"}'

# Expected: JSON response with search results
```

### Option 3: SerpAPI (Free Tier: 100/month)

**Advantages:**
- ✅ 100 free searches per month
- ✅ Excellent result quality
- ✅ Google, Bing, Baidu support
- ✅ Easy integration

**Disadvantages:**
- ❌ Limited free tier
- ❌ Paid plans start at $10/month

**Setup Instructions:**

#### Step 1: Create SerpAPI Account

```bash
# 1. Go to https://serpapi.com/
# 2. Click "Sign Up"
# 3. Create account with email
# 4. Verify email
# 5. Go to Dashboard
# 6. Copy your API key
```

#### Step 2: Configure Orchestrator

```bash
cat > orchestrator/.env << 'EOF'
SEARCH_PROVIDER=serpapi
SERPAPI_KEY=your-serpapi-key-here
EOF
```

#### Step 3: Verify Configuration

```bash
# Test SerpAPI search
curl -X POST http://localhost:3001/api/search \
  -H "Content-Type: application/json" \
  -d '{"query":"Node.js performance optimization"}'

# Expected: JSON response with search results
```

### Option 4: Google Custom Search (Free Tier: 100/day)

**Advantages:**
- ✅ 100 free queries per day
- ✅ Best result quality
- ✅ Advanced search operators
- ✅ Customizable search engine

**Disadvantages:**
- ❌ Limited free tier
- ❌ Paid: $5 per 1,000 queries after free tier

**Setup Instructions:**

#### Step 1: Create Google Custom Search Engine

```bash
# 1. Go to https://programmablesearchengine.google.com/
# 2. Click "Create"
# 3. Enter search engine name (e.g., "NeuroCode Search")
# 4. Select "Search the entire web"
# 5. Click "Create"
# 6. Copy the "Search engine ID" (cx parameter)
```

#### Step 2: Create Google Cloud Project and API Key

```bash
# 1. Go to https://console.cloud.google.com/
# 2. Create a new project
# 3. Enable "Custom Search API"
# 4. Go to "Credentials"
# 5. Click "Create Credentials" → "API Key"
# 6. Copy the API key
```

#### Step 3: Configure Orchestrator

```bash
cat > orchestrator/.env << 'EOF'
SEARCH_PROVIDER=google
GOOGLE_API_KEY=your-google-api-key-here
GOOGLE_SEARCH_ENGINE_ID=your-search-engine-id-here
EOF
```

#### Step 4: Verify Configuration

```bash
# Test Google search
curl -X POST http://localhost:3001/api/search \
  -H "Content-Type: application/json" \
  -d '{"query":"Python async programming"}'

# Expected: JSON response with search results
```

### Option 5: Brave Search API (Free Tier Available)

**Advantages:**
- ✅ Free tier available
- ✅ Privacy-focused
- ✅ Good result quality
- ✅ Fast responses

**Disadvantages:**
- ❌ Newer API, less documentation
- ❌ Limited free tier

**Setup Instructions:**

```bash
# 1. Go to https://api.search.brave.com/
# 2. Sign up for free tier
# 3. Copy your API key

# 2. Configure orchestrator
cat > orchestrator/.env << 'EOF'
SEARCH_PROVIDER=brave
BRAVE_API_KEY=your-brave-api-key-here
EOF

# 3. Verify
curl -X POST http://localhost:3001/api/search \
  -H "Content-Type: application/json" \
  -d '{"query":"Web development trends 2024"}'
```

### Option 6: Mock Search (Testing Only)

**Use for testing without API keys:**

```bash
cat > orchestrator/.env << 'EOF'
SEARCH_PROVIDER=mock
EOF

# Mock search returns simulated results instantly
curl -X POST http://localhost:3001/api/search \
  -H "Content-Type: application/json" \
  -d '{"query":"any query"}'
```

---

## GitHub Automation Configuration

### Overview

GitHub automation enables NeuroCode AI to:
- Create pull requests
- Post comments on issues/PRs
- List and manage PRs
- Automate code review workflows

### Prerequisites

- GitHub account
- Repository with write access
- Personal Access Token (PAT)

### Step 1: Create GitHub Personal Access Token

#### Option A: Classic Token (Simpler)

```bash
# 1. Go to https://github.com/settings/tokens
# 2. Click "Generate new token" → "Generate new token (classic)"
# 3. Set token name: "NeuroCode AI"
# 4. Set expiration: 90 days (or custom)
# 5. Select scopes:
#    ✅ repo (full control of private repositories)
#    ✅ workflow (update GitHub Action workflows)
#    ✅ write:packages (write packages to GitHub Packages)
# 6. Click "Generate token"
# 7. Copy the token (you won't see it again!)
```

#### Option B: Fine-Grained Token (More Secure)

```bash
# 1. Go to https://github.com/settings/tokens?type=beta
# 2. Click "Generate new token" → "Generate new fine-grained token"
# 3. Set token name: "NeuroCode AI"
# 4. Set expiration: 90 days
# 5. Select repository access: "Only select repositories"
# 6. Select your repository
# 7. Select permissions:
#    ✅ Contents: Read and write
#    ✅ Pull requests: Read and write
#    ✅ Issues: Read and write
#    ✅ Workflows: Read and write
# 8. Click "Generate token"
# 9. Copy the token
```

### Step 2: Configure Orchestrator

```bash
cat > orchestrator/.env << 'EOF'
GITHUB_TOKEN=ghp_your-token-here
GITHUB_OWNER=your-username
GITHUB_REPO=your-repo-name
EOF
```

**Example:**
```bash
cat > orchestrator/.env << 'EOF'
GITHUB_TOKEN=ghp_1234567890abcdefghijklmnopqrstuvwxyz
GITHUB_OWNER=perpetualadam
GITHUB_REPO=NeuroCode-AI
EOF
```

### Step 3: Verify GitHub Configuration

#### Test 1: Verify Token Validity

```bash
# Replace YOUR_TOKEN with your actual token
curl -H "Authorization: Bearer ghp_your-token-here" \
  https://api.github.com/user

# Expected output (JSON):
# {
#   "login": "your-username",
#   "id": 12345678,
#   "name": "Your Name",
#   ...
# }
```

#### Test 2: Verify Repository Access

```bash
# Replace YOUR_TOKEN, OWNER, REPO with actual values
curl -H "Authorization: Bearer ghp_your-token-here" \
  https://api.github.com/repos/your-username/your-repo

# Expected output (JSON):
# {
#   "id": 123456789,
#   "name": "your-repo",
#   "full_name": "your-username/your-repo",
#   ...
# }
```

#### Test 3: Test PR Creation (via NeuroCode API)

```bash
# First, create a test branch
cd /path/to/your/repo
git checkout -b test/neurocode-pr
echo "# Test PR from NeuroCode AI" > TEST.md
git add TEST.md
git commit -m "Test PR from NeuroCode AI"
git push origin test/neurocode-pr

# Then, create PR via NeuroCode API
curl -X POST http://localhost:3001/api/github/create-pr \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test PR from NeuroCode AI",
    "body": "This is a test PR created by NeuroCode AI",
    "head": "test/neurocode-pr",
    "base": "main"
  }'

# Expected output (JSON):
# {
#   "number": 123,
#   "url": "https://api.github.com/repos/...",
#   "htmlUrl": "https://github.com/...",
#   "state": "open",
#   "title": "Test PR from NeuroCode AI"
# }
```

---

## Configuration Templates

### Template A: Full-Featured (Local LLM + All Internet Features)

```bash
cat > orchestrator/.env << 'EOF'
# ============================================================================
# Orchestrator Configuration
# ============================================================================
PORT=3001
NODE_ENV=development
CONTEXT_ENGINE_URL=http://localhost:8000
LOG_LEVEL=info

# ============================================================================
# LLM Configuration (Local)
# ============================================================================
LLM_PROVIDER=local
LLM_BASE_URL=http://localhost:11434
LLM_MODEL=llama2
LLM_TEMPERATURE=0.7
LLM_MAX_TOKENS=2000

# ============================================================================
# Web Search Configuration (Choose ONE)
# ============================================================================
# Option 1: DuckDuckGo (Free, no API key)
SEARCH_PROVIDER=duckduckgo

# Option 2: Bing (Free tier: 1,000/month)
# SEARCH_PROVIDER=bing
# BING_API_KEY=your-bing-api-key-here

# Option 3: SerpAPI (Free tier: 100/month)
# SEARCH_PROVIDER=serpapi
# SERPAPI_KEY=your-serpapi-key-here

# Option 4: Google (Free tier: 100/day)
# SEARCH_PROVIDER=google
# GOOGLE_API_KEY=your-google-api-key-here
# GOOGLE_SEARCH_ENGINE_ID=your-search-engine-id-here

# Option 5: Brave (Free tier available)
# SEARCH_PROVIDER=brave
# BRAVE_API_KEY=your-brave-api-key-here

# ============================================================================
# GitHub Configuration
# ============================================================================
GITHUB_TOKEN=ghp_your-token-here
GITHUB_OWNER=your-username
GITHUB_REPO=your-repo-name
EOF
```

### Template B: Cloud LLM + Internet Features

```bash
cat > orchestrator/.env << 'EOF'
# ============================================================================
# Orchestrator Configuration
# ============================================================================
PORT=3001
NODE_ENV=development
CONTEXT_ENGINE_URL=http://localhost:8000
LOG_LEVEL=info

# ============================================================================
# LLM Configuration (Cloud - OpenAI)
# ============================================================================
LLM_PROVIDER=openai
LLM_MODEL=gpt-4
LLM_API_KEY=sk-your-openai-key-here
LLM_TEMPERATURE=0.7
LLM_MAX_TOKENS=2000

# ============================================================================
# Web Search Configuration
# ============================================================================
SEARCH_PROVIDER=google
GOOGLE_API_KEY=your-google-api-key-here
GOOGLE_SEARCH_ENGINE_ID=your-search-engine-id-here

# ============================================================================
# GitHub Configuration
# ============================================================================
GITHUB_TOKEN=ghp_your-token-here
GITHUB_OWNER=your-username
GITHUB_REPO=your-repo-name
EOF
```

### Template C: Offline-Only (No Internet)

```bash
cat > orchestrator/.env << 'EOF'
# ============================================================================
# Orchestrator Configuration
# ============================================================================
PORT=3001
NODE_ENV=development
CONTEXT_ENGINE_URL=http://localhost:8000
LOG_LEVEL=info

# ============================================================================
# LLM Configuration (Local)
# ============================================================================
LLM_PROVIDER=local
LLM_BASE_URL=http://localhost:11434
LLM_MODEL=llama2
LLM_TEMPERATURE=0.7
LLM_MAX_TOKENS=2000

# ============================================================================
# Web Search Configuration (Mock - No Internet)
# ============================================================================
SEARCH_PROVIDER=mock

# ============================================================================
# GitHub Configuration (Disabled - No Internet)
# ============================================================================
# GITHUB_TOKEN=
# GITHUB_OWNER=
# GITHUB_REPO=
EOF
```

### Template D: Hybrid (Local LLM + Free Web Search Only)

```bash
cat > orchestrator/.env << 'EOF'
# ============================================================================
# Orchestrator Configuration
# ============================================================================
PORT=3001
NODE_ENV=development
CONTEXT_ENGINE_URL=http://localhost:8000
LOG_LEVEL=info

# ============================================================================
# LLM Configuration (Local)
# ============================================================================
LLM_PROVIDER=local
LLM_BASE_URL=http://localhost:11434
LLM_MODEL=llama2
LLM_TEMPERATURE=0.7
LLM_MAX_TOKENS=2000

# ============================================================================
# Web Search Configuration (Free - DuckDuckGo)
# ============================================================================
SEARCH_PROVIDER=duckduckgo

# ============================================================================
# GitHub Configuration (Disabled)
# ============================================================================
# GITHUB_TOKEN=
# GITHUB_OWNER=
# GITHUB_REPO=
EOF
```

---

## Verification and Testing

### Test 1: Verify Web Search is Working

```bash
# Start services
docker-compose up

# In another terminal, test web search
curl -X POST http://localhost:3001/api/search \
  -H "Content-Type: application/json" \
  -d '{"query":"TypeScript generics tutorial"}'

# Expected: JSON response with search results
```

### Test 2: Verify GitHub Integration

```bash
# Test GitHub token validity
curl -H "Authorization: Bearer ghp_your-token-here" \
  https://api.github.com/user

# Expected: JSON with your GitHub user info
```

### Test 3: Complete Workflow Test

```bash
# 1. Start services
docker-compose up

# 2. Test chat with web search
curl -X POST http://localhost:3001/api/orchestrate \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Search for React hooks best practices and summarize",
    "context": []
  }'

# Expected: Response with web search results integrated
```

---

## Troubleshooting

### Web Search Issues

**Issue: "Search provider not found"**
```bash
# Solution: Check SEARCH_PROVIDER is set correctly
cat orchestrator/.env | grep SEARCH_PROVIDER

# Should output: SEARCH_PROVIDER=duckduckgo (or other provider)
```

**Issue: "API key invalid"**
```bash
# Solution: Verify API key format
# For Google: Should start with "AIza"
# For SerpAPI: Should start with "serp_"
# For Bing: Should be a long alphanumeric string

# Test API key directly
curl "https://www.googleapis.com/customsearch/v1?q=test&key=YOUR_KEY&cx=YOUR_CX"
```

**Issue: "Rate limit exceeded"**
```bash
# Solution: Check your free tier limits
# DuckDuckGo: Unlimited
# Bing: 1,000/month
# SerpAPI: 100/month
# Google: 100/day

# Wait for rate limit to reset or upgrade plan
```

### GitHub Issues

**Issue: "Invalid token"**
```bash
# Solution: Verify token format
# Should start with "ghp_" (classic) or "github_pat_" (fine-grained)

# Test token
curl -H "Authorization: Bearer YOUR_TOKEN" https://api.github.com/user
```

**Issue: "Permission denied"**
```bash
# Solution: Check token scopes
# Required: repo, workflow, write:packages

# Regenerate token with correct scopes
# https://github.com/settings/tokens
```

**Issue: "Repository not found"**
```bash
# Solution: Verify GITHUB_OWNER and GITHUB_REPO
cat orchestrator/.env | grep GITHUB

# Should output:
# GITHUB_TOKEN=ghp_...
# GITHUB_OWNER=your-username
# GITHUB_REPO=your-repo-name
```

---

## Cost Comparison

| Provider | Free Tier | Paid Tier | Best For |
|----------|-----------|-----------|----------|
| DuckDuckGo | Unlimited | N/A | Free, unlimited searches |
| Bing | 1,000/month | $1-7/1K | Budget-conscious |
| SerpAPI | 100/month | $10-100/mo | Quality results |
| Google | 100/day | $5/1K | Best quality |
| Brave | Free tier | Paid | Privacy-focused |
| Mock | Unlimited | N/A | Testing only |

---

## Summary

✅ **Web Search**: 5 providers available (1 free unlimited)  
✅ **GitHub Automation**: Full PR creation and management  
✅ **Easy Configuration**: Just set environment variables  
✅ **Verification**: Simple curl commands to test  
✅ **Troubleshooting**: Common issues and solutions included  

---

**Status**: ✅ COMPLETE  
**Date**: 2025-10-19  
**Version**: 1.0.0

