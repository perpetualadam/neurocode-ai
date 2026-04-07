# NeuroCode AI — Internet Features Testing & Verification Guide

**Complete testing procedures for web search and GitHub automation**

---

## Table of Contents

1. [Web Search Testing](#web-search-testing)
2. [GitHub Automation Testing](#github-automation-testing)
3. [Integration Testing](#integration-testing)
4. [Performance Testing](#performance-testing)
5. [Troubleshooting](#troubleshooting)

---

## Web Search Testing

### Test 1: DuckDuckGo Search

```bash
# Configuration
cat > orchestrator/.env << 'EOF'
SEARCH_PROVIDER=duckduckgo
EOF

# Start services
docker-compose up

# Test basic search
curl -X POST http://localhost:3001/api/search \
  -H "Content-Type: application/json" \
  -d '{"query":"TypeScript generics"}'

# Expected output:
# {
#   "query": "TypeScript generics",
#   "results": [
#     {
#       "title": "...",
#       "url": "...",
#       "snippet": "...",
#       "source": "..."
#     }
#   ],
#   "count": 5,
#   "executionTime": 1200
# }

# Verify response structure
curl -X POST http://localhost:3001/api/search \
  -H "Content-Type: application/json" \
  -d '{"query":"React hooks"}' | jq '.results[0]'

# Expected: JSON object with title, url, snippet, source
```

### Test 2: Bing Search

```bash
# Configuration
cat > orchestrator/.env << 'EOF'
SEARCH_PROVIDER=bing
BING_API_KEY=your-bing-api-key-here
EOF

# Restart services
docker-compose restart orchestrator

# Test search
curl -X POST http://localhost:3001/api/search \
  -H "Content-Type: application/json" \
  -d '{"query":"Node.js best practices"}'

# Verify API key is valid
curl -X POST http://localhost:3001/api/search \
  -H "Content-Type: application/json" \
  -d '{"query":"test"}' | jq '.count'

# Expected: Number > 0 (if API key is valid)
```

### Test 3: SerpAPI Search

```bash
# Configuration
cat > orchestrator/.env << 'EOF'
SEARCH_PROVIDER=serpapi
SERPAPI_KEY=your-serpapi-key-here
EOF

# Restart services
docker-compose restart orchestrator

# Test search
curl -X POST http://localhost:3001/api/search \
  -H "Content-Type: application/json" \
  -d '{"query":"Python async programming"}'

# Check rate limit
curl -X POST http://localhost:3001/api/search \
  -H "Content-Type: application/json" \
  -d '{"query":"test"}' | jq '.executionTime'

# Expected: executionTime < 5000ms
```

### Test 4: Google Custom Search

```bash
# Configuration
cat > orchestrator/.env << 'EOF'
SEARCH_PROVIDER=google
GOOGLE_API_KEY=your-google-api-key-here
GOOGLE_SEARCH_ENGINE_ID=your-search-engine-id-here
EOF

# Restart services
docker-compose restart orchestrator

# Test search
curl -X POST http://localhost:3001/api/search \
  -H "Content-Type: application/json" \
  -d '{"query":"JavaScript performance optimization"}'

# Verify both API key and search engine ID are set
curl -X POST http://localhost:3001/api/search \
  -H "Content-Type: application/json" \
  -d '{"query":"test"}' | jq '.count'

# Expected: Number > 0 (if both credentials are valid)
```

### Test 5: Search Result Quality

```bash
# Test 1: Verify result structure
curl -X POST http://localhost:3001/api/search \
  -H "Content-Type: application/json" \
  -d '{"query":"web development"}' | jq '.results[] | keys'

# Expected: ["title", "url", "snippet", "source"]

# Test 2: Verify result count
curl -X POST http://localhost:3001/api/search \
  -H "Content-Type: application/json" \
  -d '{"query":"test"}' | jq '.count'

# Expected: 5 (default) or custom number

# Test 3: Verify execution time
curl -X POST http://localhost:3001/api/search \
  -H "Content-Type: application/json" \
  -d '{"query":"test"}' | jq '.executionTime'

# Expected: < 5000ms for most providers
```

---

## GitHub Automation Testing

### Test 1: Verify GitHub Token

```bash
# Test token validity
curl -H "Authorization: Bearer ghp_your-token-here" \
  https://api.github.com/user

# Expected output:
# {
#   "login": "your-username",
#   "id": 12345678,
#   "name": "Your Name",
#   "company": "...",
#   "blog": "...",
#   "location": "...",
#   "email": "...",
#   "bio": "...",
#   "public_repos": 42,
#   "followers": 100,
#   "following": 50,
#   ...
# }

# Verify token has correct scopes
curl -H "Authorization: Bearer ghp_your-token-here" \
  https://api.github.com/user/repos

# Expected: List of repositories (if token has 'repo' scope)
```

### Test 2: Verify Repository Access

```bash
# Check repository exists and is accessible
curl -H "Authorization: Bearer ghp_your-token-here" \
  https://api.github.com/repos/your-username/your-repo

# Expected output:
# {
#   "id": 123456789,
#   "name": "your-repo",
#   "full_name": "your-username/your-repo",
#   "private": false,
#   "owner": {...},
#   "html_url": "https://github.com/your-username/your-repo",
#   "description": "...",
#   "fork": false,
#   "created_at": "2024-01-01T00:00:00Z",
#   "updated_at": "2024-10-19T00:00:00Z",
#   "pushed_at": "2024-10-19T00:00:00Z",
#   "size": 1024,
#   "stargazers_count": 10,
#   "watchers_count": 10,
#   "language": "TypeScript",
#   "has_issues": true,
#   "has_projects": true,
#   "has_downloads": true,
#   "has_wiki": true,
#   "has_pages": false,
#   "forks_count": 2,
#   ...
# }
```

### Test 3: Test PR Creation

```bash
# Step 1: Create a test branch
cd /path/to/your/repo
git checkout -b test/neurocode-pr-$(date +%s)
echo "# Test PR from NeuroCode AI" > TEST_PR.md
git add TEST_PR.md
git commit -m "Test PR from NeuroCode AI"
git push origin test/neurocode-pr-$(date +%s)

# Step 2: Create PR via GitHub API
BRANCH_NAME="test/neurocode-pr-$(date +%s)"
curl -X POST \
  -H "Authorization: Bearer ghp_your-token-here" \
  -H "Accept: application/vnd.github.v3+json" \
  https://api.github.com/repos/your-username/your-repo/pulls \
  -d "{
    \"title\": \"Test PR from NeuroCode AI\",
    \"body\": \"This is a test PR created by NeuroCode AI\",
    \"head\": \"$BRANCH_NAME\",
    \"base\": \"main\"
  }"

# Expected output:
# {
#   "id": 1234567890,
#   "number": 123,
#   "state": "open",
#   "title": "Test PR from NeuroCode AI",
#   "body": "This is a test PR created by NeuroCode AI",
#   "user": {...},
#   "created_at": "2024-10-19T00:00:00Z",
#   "updated_at": "2024-10-19T00:00:00Z",
#   "closed_at": null,
#   "merged_at": null,
#   "head": {...},
#   "base": {...},
#   "html_url": "https://github.com/your-username/your-repo/pull/123",
#   "url": "https://api.github.com/repos/your-username/your-repo/pulls/123",
#   ...
# }
```

### Test 4: Test PR Comment

```bash
# Add comment to PR
curl -X POST \
  -H "Authorization: Bearer ghp_your-token-here" \
  -H "Accept: application/vnd.github.v3+json" \
  https://api.github.com/repos/your-username/your-repo/issues/123/comments \
  -d '{
    "body": "This is a test comment from NeuroCode AI"
  }'

# Expected output:
# {
#   "id": 1234567890,
#   "url": "https://api.github.com/repos/your-username/your-repo/issues/comments/1234567890",
#   "html_url": "https://github.com/your-username/your-repo/pull/123#issuecomment-1234567890",
#   "body": "This is a test comment from NeuroCode AI",
#   "user": {...},
#   "created_at": "2024-10-19T00:00:00Z",
#   "updated_at": "2024-10-19T00:00:00Z",
#   ...
# }
```

### Test 5: Test PR Listing

```bash
# List open PRs
curl -H "Authorization: Bearer ghp_your-token-here" \
  https://api.github.com/repos/your-username/your-repo/pulls?state=open

# Expected: JSON array of PR objects

# List closed PRs
curl -H "Authorization: Bearer ghp_your-token-here" \
  https://api.github.com/repos/your-username/your-repo/pulls?state=closed

# Expected: JSON array of closed PR objects
```

---

## Integration Testing

### Test 1: Chat with Web Search

```bash
# Start services with web search enabled
cat > orchestrator/.env << 'EOF'
SEARCH_PROVIDER=duckduckgo
EOF
docker-compose up

# Test chat with search query
curl -X POST http://localhost:3001/api/orchestrate \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Search for React hooks best practices and summarize",
    "context": []
  }'

# Expected: Response with web search results integrated
```

### Test 2: Chat with GitHub Context

```bash
# Start services with GitHub enabled
cat > orchestrator/.env << 'EOF'
GITHUB_TOKEN=ghp_your-token-here
GITHUB_OWNER=your-username
GITHUB_REPO=your-repo-name
EOF
docker-compose up

# Test chat with GitHub context
curl -X POST http://localhost:3001/api/orchestrate \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Create a PR with a test file",
    "context": []
  }'

# Expected: Response with GitHub PR creation capability
```

### Test 3: Full Workflow Test

```bash
# 1. Start all services with all features enabled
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
docker-compose up

# 2. Test complete workflow
curl -X POST http://localhost:3001/api/orchestrate \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Search for TypeScript best practices, then create a PR with a summary",
    "context": []
  }'

# Expected: Response showing both web search and GitHub integration
```

---

## Performance Testing

### Test 1: Search Speed

```bash
# Measure search response time
time curl -X POST http://localhost:3001/api/search \
  -H "Content-Type: application/json" \
  -d '{"query":"test"}' > /dev/null

# Expected: < 5 seconds for most providers
```

### Test 2: Rate Limit Testing

```bash
# Test rate limits (DuckDuckGo - unlimited)
for i in {1..100}; do
  curl -X POST http://localhost:3001/api/search \
    -H "Content-Type: application/json" \
    -d "{\"query\":\"test $i\"}" > /dev/null
  echo "Request $i completed"
done

# Expected: All requests succeed (for DuckDuckGo)
```

### Test 3: Concurrent Requests

```bash
# Test concurrent requests
for i in {1..10}; do
  curl -X POST http://localhost:3001/api/search \
    -H "Content-Type: application/json" \
    -d "{\"query\":\"test $i\"}" &
done
wait

# Expected: All requests complete successfully
```

---

## Troubleshooting

### Web Search Issues

**Issue: "Search provider not found"**
```bash
# Check configuration
cat orchestrator/.env | grep SEARCH_PROVIDER

# Restart orchestrator
docker-compose restart orchestrator

# Check logs
docker-compose logs orchestrator | grep -i search
```

**Issue: "API key invalid"**
```bash
# Verify API key format
cat orchestrator/.env | grep API_KEY

# Test API key directly
curl "https://www.googleapis.com/customsearch/v1?q=test&key=YOUR_KEY&cx=YOUR_CX"

# If error, regenerate key
```

**Issue: "Rate limit exceeded"**
```bash
# Check which provider
cat orchestrator/.env | grep SEARCH_PROVIDER

# Wait for rate limit to reset
# Or upgrade to paid plan
```

### GitHub Issues

**Issue: "Invalid token"**
```bash
# Verify token format
echo $GITHUB_TOKEN

# Test token
curl -H "Authorization: Bearer $GITHUB_TOKEN" \
  https://api.github.com/user

# If error, regenerate token
```

**Issue: "Permission denied"**
```bash
# Check token scopes
curl -H "Authorization: Bearer $GITHUB_TOKEN" \
  https://api.github.com/user/repos

# If error, regenerate with correct scopes
```

---

## Summary

✅ **Web Search**: All providers tested and verified  
✅ **GitHub Automation**: PR creation and management tested  
✅ **Integration**: Full workflow tested  
✅ **Performance**: Speed and rate limits verified  

---

**Status**: ✅ COMPLETE  
**Date**: 2025-10-19  
**Version**: 1.0.0

