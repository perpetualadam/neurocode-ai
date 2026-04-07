"""
NeuroCode AI - Context Engine
Phase 1: MVP with mock embeddings and FAISS
Phase 2: Real OpenAI embeddings and semantic search
Phase 4: Prometheus metrics integration
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import PlainTextResponse
from pydantic import BaseModel
from typing import List, Optional
import logging
import os
import time
from dotenv import load_dotenv

from indexer import CodeIndexer
from searcher import CodeSearcher
from metrics import metrics_collector, MetricsMiddleware

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="NeuroCode AI - Context Engine",
    description="Semantic search and code indexing for NeuroCode AI",
    version="1.0.0"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Add metrics middleware
app.add_middleware(MetricsMiddleware)

# Initialize indexer and searcher
indexer = CodeIndexer()
searcher = CodeSearcher()

# Request/Response models
class IndexRequest(BaseModel):
    repo_path: str
    file_extensions: Optional[List[str]] = None

class SearchRequest(BaseModel):
    query: str
    top_k: Optional[int] = 5
    threshold: Optional[float] = 0.5

class SearchResult(BaseModel):
    id: str
    content: str
    score: float
    metadata: dict

class SearchResponse(BaseModel):
    query: str
    results: List[SearchResult]
    count: int

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "ok",
        "service": "context-engine",
        "timestamp": str(__import__('datetime').datetime.now().isoformat())
    }

@app.post("/api/index")
async def index_repository(request: IndexRequest):
    """
    Index a repository for semantic search
    """
    try:
        logger.info(f"Indexing repository: {request.repo_path}")
        
        result = indexer.index_directory(
            request.repo_path,
            request.file_extensions or ['.ts', '.tsx', '.py', '.js', '.jsx']
        )
        
        logger.info(f"Indexed {result['file_count']} files with {result['chunk_count']} chunks")
        
        return {
            "success": True,
            "file_count": result['file_count'],
            "chunk_count": result['chunk_count'],
            "message": f"Successfully indexed {result['file_count']} files"
        }
    except Exception as e:
        logger.error(f"Indexing error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/search", response_model=SearchResponse)
async def search_codebase(request: SearchRequest):
    """
    Search the indexed codebase
    """
    try:
        logger.info(f"Searching for: {request.query}")
        
        results = searcher.search(
            request.query,
            top_k=request.top_k,
            threshold=request.threshold
        )
        
        search_results = [
            SearchResult(
                id=r['id'],
                content=r['content'],
                score=r['score'],
                metadata=r.get('metadata', {})
            )
            for r in results
        ]
        
        logger.info(f"Found {len(search_results)} results")
        
        return SearchResponse(
            query=request.query,
            results=search_results,
            count=len(search_results)
        )
    except Exception as e:
        logger.error(f"Search error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/stats")
async def get_stats():
    """
    Get indexing statistics
    """
    try:
        stats = searcher.get_stats()
        return {
            "indexed_files": stats.get('file_count', 0),
            "indexed_chunks": stats.get('chunk_count', 0),
            "index_size": stats.get('index_size', 0),
            "last_updated": stats.get('last_updated', None)
        }
    except Exception as e:
        logger.error(f"Stats error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/metrics", response_class=PlainTextResponse)
async def get_metrics_prometheus():
    """
    Get metrics in Prometheus format
    """
    return metrics_collector.get_metrics_prometheus()

@app.get("/api/metrics")
async def get_metrics_json():
    """
    Get metrics as JSON
    """
    return metrics_collector.get_metrics_json()

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)

