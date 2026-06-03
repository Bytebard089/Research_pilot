import chromadb
from chromadb.utils import embedding_functions
import os
from typing import List, Optional
from datetime import datetime

CHROMA_PERSIST_DIR = os.getenv("CHROMA_PERSIST_DIR", "./data/chroma")

class MemoryManager:
    def __init__(self):
        self.client = chromadb.PersistentClient(path=CHROMA_PERSIST_DIR)
        self.ef = embedding_functions.SentenceTransformerEmbeddingFunction(
            model_name="all-MiniLM-L6-v2"
        )
        self.sessions_collection = self.client.get_or_create_collection(
            name="research_sessions",
            embedding_function=self.ef
        )
        self.insights_collection = self.client.get_or_create_collection(
            name="research_insights",
            embedding_function=self.ef
        )

    def store_session(self, session_id: str, topic: str, report: str):
        try:
            self.sessions_collection.upsert(
                ids=[session_id],
                documents=[report],
                metadatas=[{
                    "topic": topic,
                    "session_id": session_id,
                    "timestamp": datetime.now().isoformat()
                }]
            )
        except Exception as e:
            print(f"Memory store error: {e}")

    def store_insights(self, session_id: str, insights: List[dict]):
        try:
            import json
            for i, insight in enumerate(insights):
                doc_id = f"{session_id}_insight_{i}"
                self.insights_collection.upsert(
                    ids=[doc_id],
                    documents=[json.dumps(insight)],
                    metadatas=[{
                        "session_id": session_id,
                        "source": insight.get("url", ""),
                        "title": insight.get("title", "")
                    }]
                )
        except Exception as e:
            print(f"Insight store error: {e}")

    def get_insights_by_session(self, session_id: str) -> List[dict]:
        try:
            import json
            results = self.insights_collection.get(
                where={"session_id": session_id}
            )
            insights = []
            if results and results.get("documents"):
                for doc in results["documents"]:
                    try:
                        insights.append(json.loads(doc))
                    except Exception:
                        pass
            return insights
        except Exception as e:
            print(f"Get insights error: {e}")
            return []

    def get_related_sessions(self, topic: str, n_results: int = 3) -> List[dict]:
        try:
            count = self.sessions_collection.count()
            if count == 0:
                return []
            results = self.sessions_collection.query(
                query_texts=[topic],
                n_results=min(n_results, count)
            )
            if not results["documents"][0]:
                return []
            related = []
            for i, doc in enumerate(results["documents"][0]):
                related.append({
                    "topic": results["metadatas"][0][i].get("topic", ""),
                    "summary": doc[:500],
                    "timestamp": results["metadatas"][0][i].get("timestamp", "")
                })
            return related
        except Exception as e:
            print(f"Memory retrieval error: {e}")
            return []

    def get_all_sessions(self) -> List[dict]:
        try:
            count = self.sessions_collection.count()
            if count == 0:
                return []
            results = self.sessions_collection.get(
                limit=50,
                include=["metadatas", "documents"]
            )
            sessions = []
            for i, meta in enumerate(results["metadatas"]):
                sessions.append({
                    "session_id": meta.get("session_id", ""),
                    "topic": meta.get("topic", ""),
                    "timestamp": meta.get("timestamp", ""),
                    "preview": results["documents"][i][:200] if results["documents"] else ""
                })
            return sorted(sessions, key=lambda x: x["timestamp"], reverse=True)
        except Exception as e:
            print(f"Get sessions error: {e}")
            return []

    def get_session_by_id(self, session_id: str) -> Optional[dict]:
        try:
            results = self.sessions_collection.get(
                ids=[session_id],
                include=["metadatas", "documents"]
            )
            if not results.get("documents"):
                return None
            meta = results["metadatas"][0] if results.get("metadatas") else {}
            document = results["documents"][0]
            return {
                "session_id": session_id,
                "topic": meta.get("topic", ""),
                "timestamp": meta.get("timestamp", ""),
                "report": document
            }
        except Exception as e:
            print(f"Get session error: {e}")
            return None

memory_manager = MemoryManager()
