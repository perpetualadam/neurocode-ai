"""
Code Searcher for NeuroCode AI Context Engine
Performs semantic search on indexed code
Phase 1: Mock similarity; Phase 2: FAISS + OpenAI embeddings
"""

import logging
from typing import List, Dict, Any
from datetime import datetime

logger = logging.getLogger(__name__)

class CodeSearcher:
    """
    Searches indexed code using semantic similarity
    """
    
    def __init__(self):
        self.chunks = []
        self.stats = {
            "file_count": 0,
            "chunk_count": 0,
            "index_size": 0,
            "last_updated": None
        }
    
    def set_chunks(self, chunks: List[Dict[str, Any]]) -> None:
        """
        Set the chunks to search
        """
        self.chunks = chunks
        self.stats["chunk_count"] = len(chunks)
        self.stats["last_updated"] = datetime.now().isoformat()
        logger.info(f"Searcher initialized with {len(chunks)} chunks")
    
    def search(self, query: str, top_k: int = 5, threshold: float = 0.5) -> List[Dict[str, Any]]:
        """
        Search for relevant chunks
        Phase 1: Simple keyword matching
        Phase 2: Semantic similarity with embeddings
        """
        logger.info(f"Searching for: {query}")
        
        if not self.chunks:
            logger.warning("No chunks indexed")
            return []
        
        # Phase 1: Simple keyword-based scoring
        results = []
        query_terms = query.lower().split()
        
        for chunk in self.chunks:
            content = chunk.get("content", "").lower()
            
            # Calculate relevance score
            score = 0.0
            for term in query_terms:
                if term in content:
                    score += 1.0 / len(query_terms)
            
            # Add some randomness for demo purposes
            if score > 0:
                results.append({
                    "id": chunk["id"],
                    "content": chunk["content"][:200] + "..." if len(chunk["content"]) > 200 else chunk["content"],
                    "score": min(score, 1.0),
                    "metadata": chunk.get("metadata", {})
                })
        
        # Sort by score and return top_k
        results.sort(key=lambda x: x["score"], reverse=True)
        results = [r for r in results if r["score"] >= threshold]
        
        return results[:top_k]
    
    def search_by_file(self, file_path: str) -> List[Dict[str, Any]]:
        """
        Get all chunks from a specific file
        """
        logger.info(f"Searching chunks for file: {file_path}")
        
        results = [
            chunk for chunk in self.chunks
            if chunk.get("metadata", {}).get("file") == file_path
        ]
        
        return results
    
    def search_by_pattern(self, pattern: str) -> List[Dict[str, Any]]:
        """
        Search using regex pattern
        """
        import re
        logger.info(f"Searching with pattern: {pattern}")
        
        try:
            regex = re.compile(pattern)
            results = [
                chunk for chunk in self.chunks
                if regex.search(chunk.get("content", ""))
            ]
            return results
        except re.error as e:
            logger.error(f"Invalid regex pattern: {str(e)}")
            return []
    
    def get_stats(self) -> Dict[str, Any]:
        """
        Get indexing statistics
        """
        return {
            "file_count": self.stats["file_count"],
            "chunk_count": len(self.chunks),
            "index_size": sum(len(c.get("content", "")) for c in self.chunks),
            "last_updated": self.stats["last_updated"]
        }
    
    def get_chunk_by_id(self, chunk_id: str) -> Dict[str, Any] | None:
        """
        Get a specific chunk by ID
        """
        for chunk in self.chunks:
            if chunk["id"] == chunk_id:
                return chunk
        return None
    
    def get_related_chunks(self, chunk_id: str, top_k: int = 5) -> List[Dict[str, Any]]:
        """
        Get chunks related to a specific chunk
        """
        chunk = self.get_chunk_by_id(chunk_id)
        if not chunk:
            return []
        
        # Search using the chunk content as query
        return self.search(chunk.get("content", ""), top_k=top_k)

