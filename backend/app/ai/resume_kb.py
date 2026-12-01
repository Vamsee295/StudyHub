"""
Resume knowledge base for StudyHub's resume assistant.

Source: backend/data/resume_kb/*.md, written by StudyHub (original text, no copied resumes). Each file has
front matter (topic, roles) and "## " sections; every section is one retrievable chunk with an id such as
"ats-fundamentals#how-parsers-read-a-pdf". Retrieval is BM25 (app.ai.rag.Index) plus filters on role and topic,
so a backend student gets backend guidance first and every answer can cite its source chunk.
ponytail: BM25 only, same as rag.py; blend embeddings when Ollama embeddings are available and evals show misses.
"""
from __future__ import annotations

import re
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path

from app.ai.rag import Index

KB_DIR = Path(__file__).resolve().parents[2] / "data" / "resume_kb"

ROLES = ("sde", "frontend", "backend", "fullstack", "data-analyst", "ml", "business-analyst", "fresher")


@dataclass
class KbChunk:
    id: str          # "file#section-slug"
    title: str       # "Fitting one A4 page without losing readability · What to keep"
    url: str         # same as id, so rag.Index can dedupe
    text: str
    topic: str
    roles: tuple[str, ...]  # ("all",) or specific role ids


def _slug(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def _front_matter(raw: str) -> tuple[dict[str, str], str]:
    if not raw.startswith("---"):
        return {}, raw
    end = raw.find("\n---", 3)
    meta: dict[str, str] = {}
    for line in raw[3:end].strip().splitlines():
        if ":" in line:
            k, v = line.split(":", 1)
            meta[k.strip()] = v.strip()
    return meta, raw[end + 4:].lstrip("\n")


def load_chunks(directory: Path = KB_DIR) -> list[KbChunk]:
    chunks: list[KbChunk] = []
    for path in sorted(directory.glob("*.md")):
        meta, body = _front_matter(path.read_text(encoding="utf-8"))
        topic = meta.get("topic", "general")
        roles = tuple(r.strip() for r in meta.get("roles", "all").split(",") if r.strip()) or ("all",)
        doc_title = next((ln[2:].strip() for ln in body.splitlines() if ln.startswith("# ")), path.stem)
        for block in re.split(r"(?m)^## ", body)[1:]:
            heading, _, text = block.partition("\n")
            heading, text = heading.strip(), text.strip()
            if not text:
                continue
            cid = f"{path.stem}#{_slug(heading)}"
            chunks.append(KbChunk(cid, f"{doc_title} · {heading}", cid, text, topic, roles))
    return chunks


@lru_cache(maxsize=1)
def _index() -> Index:
    return Index(load_chunks())  # type: ignore[arg-type]  (KbChunk has the fields Index reads)


def reload() -> None:
    _index.cache_clear()


def search(query: str, role: str | None = None, topic: str | None = None, k: int = 4) -> list[KbChunk]:
    """Best chunks for the query. A role keeps general chunks plus that role's; topic keeps one topic."""
    hits: list[KbChunk] = _index().search(query, k=40)  # type: ignore[assignment]
    out = [
        c for c in hits
        if (not topic or c.topic == topic) and (not role or "all" in c.roles or role in c.roles)
    ]
    return out[:k]


def context_for(query: str, role: str | None = None, k: int = 4, topic: str | None = None) -> tuple[str, list[dict]]:
    """Prompt-ready context text plus the sources it came from, for citing in answers."""
    chunks = search(query, role=role, topic=topic, k=k)
    text = "\n\n".join(f"[{i}] {c.title}\n{c.text}" for i, c in enumerate(chunks, 1))
    sources = [{"n": i, "id": c.id, "title": c.title} for i, c in enumerate(chunks, 1)]
    return text, sources


if __name__ == "__main__":
    chunks = load_chunks()
    print(len(chunks), "chunks from", len({c.id.split('#')[0] for c in chunks}), "files")
