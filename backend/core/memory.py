"""Finds the passages closest in meaning to a question, for one run at a time.

Uses all-MiniLM-L6-v2 through ONNX Runtime. Chroma's built-in wrapper sends 32 texts
at once, which nearly fills a 512 MB server; batches of 4 give the same vectors.
"""
import threading
import uuid
from typing import List

import chromadb
import numpy as np
import onnxruntime as ort
from chromadb.config import Settings
from chromadb.utils.embedding_functions import ONNXMiniLM_L6_V2
from tokenizers import Tokenizer

BATCH = 4
_lock = threading.Lock()
_session = None
_tokenizer = None
_client = chromadb.EphemeralClient(Settings(anonymized_telemetry=False))


def load_model() -> None:
    global _session, _tokenizer
    with _lock:
        if _session is not None:
            return
        files = ONNXMiniLM_L6_V2()
        files._download_model_if_not_exists()
        folder = files.DOWNLOAD_PATH / files.EXTRACTED_FOLDER_NAME
        tokenizer = Tokenizer.from_file(str(folder / "tokenizer.json"))
        tokenizer.enable_truncation(max_length=256)
        tokenizer.enable_padding()
        options = ort.SessionOptions()
        options.enable_cpu_mem_arena = False
        options.enable_mem_pattern = False
        options.intra_op_num_threads = 1
        options.log_severity_level = 3
        _tokenizer = tokenizer
        _session = ort.InferenceSession(
            str(folder / "model.onnx"), options, providers=["CPUExecutionProvider"]
        )


def embed(texts: List[str]) -> List[List[float]]:
    load_model()
    vectors = []
    for start in range(0, len(texts), BATCH):
        encoded = _tokenizer.encode_batch(texts[start:start + BATCH])
        ids = np.array([e.ids for e in encoded], dtype=np.int64)
        mask = np.array([e.attention_mask for e in encoded], dtype=np.int64)
        hidden = _session.run(
            None,
            {"input_ids": ids, "attention_mask": mask, "token_type_ids": np.zeros_like(ids)},
        )[0]
        weights = mask[..., None]
        mean = (hidden * weights).sum(axis=1) / weights.sum(axis=1)
        vectors.append(mean / np.linalg.norm(mean, axis=1, keepdims=True))
    return np.vstack(vectors).tolist()


def closest_passages(question: str, passages: List[dict], per_source: int) -> List[dict]:
    """The `per_source` passages of each source that best match the question."""
    if not passages:
        return []
    name = f"run-{uuid.uuid4().hex}"
    collection = _client.create_collection(name, metadata={"hnsw:space": "cosine"}, embedding_function=None)
    try:
        collection.add(
            ids=[str(i) for i in range(len(passages))],
            embeddings=embed([p["text"] for p in passages]),
            metadatas=[{"source": p["source"]} for p in passages],
        )
        vector = embed([question])
        chosen = []
        for source in sorted({p["source"] for p in passages}):
            size = sum(p["source"] == source for p in passages)
            found = collection.query(
                query_embeddings=vector, n_results=min(per_source, size), where={"source": source}
            )
            chosen += [passages[int(i)] for i in found["ids"][0]]
        return chosen
    finally:
        _client.delete_collection(name)
