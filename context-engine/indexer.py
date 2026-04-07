"""
Code Indexer for NeuroCode AI Context Engine
Indexes code files and creates embeddings
Phase 1: Mock embeddings; Phase 2: OpenAI embeddings
"""

import os
import logging
from pathlib import Path
from typing import List, Dict, Any
import json
from datetime import datetime

logger = logging.getLogger(__name__)

class CodeIndexer:
    """
    Indexes code files from a repository
    Creates chunks and generates embeddings
    """
    
    def __init__(self, chunk_size: int = 512, chunk_overlap: int = 50):
        self.chunk_size = chunk_size
        self.chunk_overlap = chunk_overlap
        self.indexed_files = []
        self.chunks = []
        
    def index_directory(self, repo_path: str, file_extensions: List[str]) -> Dict[str, Any]:
        """
        Index all files in a directory
        """
        logger.info(f"Starting indexing of {repo_path}")
        
        self.indexed_files = []
        self.chunks = []
        
        repo_path = Path(repo_path)
        
        if not repo_path.exists():
            raise ValueError(f"Repository path does not exist: {repo_path}")
        
        # Find all files with matching extensions
        for ext in file_extensions:
            for file_path in repo_path.rglob(f"*{ext}"):
                # Skip node_modules, .git, etc.
                if any(part in file_path.parts for part in ['node_modules', '.git', '__pycache__', '.venv']):
                    continue
                    
                try:
                    self._index_file(file_path)
                except Exception as e:
                    logger.warning(f"Failed to index {file_path}: {str(e)}")
        
        logger.info(f"Indexed {len(self.indexed_files)} files with {len(self.chunks)} chunks")
        
        return {
            "file_count": len(self.indexed_files),
            "chunk_count": len(self.chunks),
            "files": self.indexed_files
        }
    
    def _index_file(self, file_path: Path) -> None:
        """
        Index a single file
        """
        logger.debug(f"Indexing file: {file_path}")
        
        try:
            with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
                content = f.read()
            
            # Create chunks
            chunks = self._create_chunks(content, str(file_path))
            self.chunks.extend(chunks)
            
            self.indexed_files.append({
                "path": str(file_path),
                "size": len(content),
                "chunk_count": len(chunks),
                "indexed_at": datetime.now().isoformat()
            })
            
        except Exception as e:
            logger.error(f"Error indexing file {file_path}: {str(e)}")
            raise
    
    def _create_chunks(self, content: str, file_path: str) -> List[Dict[str, Any]]:
        """
        Split content into chunks with overlap
        """
        chunks = []
        lines = content.split('\n')
        
        chunk_lines = []
        for i, line in enumerate(lines):
            chunk_lines.append(line)
            
            if len(chunk_lines) >= self.chunk_size or i == len(lines) - 1:
                chunk_content = '\n'.join(chunk_lines)
                
                chunks.append({
                    "id": f"{file_path}:{len(chunks)}",
                    "content": chunk_content,
                    "file": file_path,
                    "chunk_index": len(chunks),
                    "metadata": {
                        "file": file_path,
                        "lines": len(chunk_lines),
                        "size": len(chunk_content)
                    }
                })
                
                # Keep overlap
                overlap_lines = self.chunk_overlap
                chunk_lines = chunk_lines[-overlap_lines:] if len(chunk_lines) > overlap_lines else []
        
        return chunks
    
    def get_chunks(self) -> List[Dict[str, Any]]:
        """
        Get all indexed chunks
        """
        return self.chunks
    
    def save_index(self, output_path: str) -> None:
        """
        Save index to disk
        """
        index_data = {
            "indexed_files": self.indexed_files,
            "chunks": self.chunks,
            "indexed_at": datetime.now().isoformat()
        }
        
        with open(output_path, 'w') as f:
            json.dump(index_data, f, indent=2)
        
        logger.info(f"Index saved to {output_path}")
    
    def load_index(self, input_path: str) -> None:
        """
        Load index from disk
        """
        with open(input_path, 'r') as f:
            index_data = json.load(f)
        
        self.indexed_files = index_data.get("indexed_files", [])
        self.chunks = index_data.get("chunks", [])
        
        logger.info(f"Index loaded from {input_path}")

