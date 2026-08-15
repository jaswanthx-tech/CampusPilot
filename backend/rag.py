import re
import math
from typing import List, Dict, Any, Tuple
from database import get_db_connection

class RAGPipeline:
    def __init__(self):
        pass

    def chunk_text(self, text: str, chunk_size: int = 250, overlap: int = 50) -> List[str]:
        words = text.split()
        if len(words) <= chunk_size:
            return [" ".join(words)]
        chunks = []
        i = 0
        while i < len(words):
            chunk = " ".join(words[i:i + chunk_size])
            chunks.append(chunk)
            i += (chunk_size - overlap)
        return chunks

    def compute_tfidf_similarity(self, query: str, document_text: str) -> float:
        # Normalize and tokenize
        query_words = set(re.findall(r'\w+', query.lower()))
        doc_words = re.findall(r'\w+', document_text.lower())
        
        if not query_words or not doc_words:
            return 0.0
            
        doc_word_counts = {}
        for w in doc_words:
            doc_word_counts[w] = doc_word_counts.get(w, 0) + 1
            
        score = 0.0
        for qw in query_words:
            if qw in doc_word_counts:
                tf = doc_word_counts[qw] / len(doc_words)
                score += (tf * 2.5)
                # Boost specific technical keywords
                if qw in ['linked', 'list', 'deletion', 'insertion', 'stack', 'queue', 'tree', 'bst', 'quicksort', 'mergesort', 'array', 'hash']:
                    score += 1.5
        return score

    def retrieve(self, query: str, top_k: int = 3) -> List[Dict[str, Any]]:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT id, filename, subject, content FROM documents WHERE status = 'Processed'")
        docs = cursor.fetchall()
        conn.close()

        results = []
        for doc in docs:
            filename = doc['filename']
            subject = doc['subject']
            content = doc['content']
            
            # Divide into chunks
            chunks = self.chunk_text(content)
            for idx, chunk in enumerate(chunks):
                sim_score = self.compute_tfidf_similarity(query, chunk)
                if sim_score > 0.05:
                    results.append({
                        "doc_id": doc['id'],
                        "filename": filename,
                        "subject": subject,
                        "chunk_index": idx + 1,
                        "score": sim_score,
                        "snippet": chunk[:350] + ("..." if len(chunk) > 350 else "")
                    })

        # Sort by similarity score descending
        results.sort(key=lambda x: x['score'], reverse=True)
        return results[:top_k]

rag_pipeline = RAGPipeline()
