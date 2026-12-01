"""Evaluation of the resume knowledge base: structure checks plus fixed questions with the passage that must be
retrieved. A change to the guidance files or to retrieval that breaks one of these shows up here."""
import re

from app.ai import resume_kb as kb

# (question, role, chunk id or ids; at least one must appear in the top 3)
CASES = [
    ("what is an ATS", None, "ats-fundamentals#what-an-ats-does"),
    ("how do parsers read a PDF resume", None, "ats-fundamentals#how-parsers-read-a-pdf"),
    ("which section headings should I use", None, "ats-fundamentals#headings-parsers-recognise"),
    ("can I use two columns or tables", None, "ats-fundamentals#layout-rules"),
    ("what date format should I use", None, "ats-fundamentals#dates-and-consistency"),
    ("how should I name my resume file", None, "ats-fundamentals#file-type"),
    ("how do I use keywords honestly", None, "ats-fundamentals#keywords-the-honest-way"),
    ("how do I write a strong bullet point", None, "resume-writing#the-bullet-formula"),
    ("which action verbs should I start with", None, "resume-writing#action-verbs"),
    ("how do I add numbers and metrics", None, "resume-writing#numbers-that-count"),
    ("how do I write the summary at the top", None, "resume-writing#summary-section"),
    ("which projects should I include", None, ("resume-writing#projects", "fresher-guidance#projects-as-proof")),
    ("how should I organise the skills section", None, "resume-writing#skills-section"),
    ("my resume runs to two pages", None, "one-page-fitting#when-it-does-not-fit"),
    ("resume page is half empty what to add", None, "one-page-fitting#when-there-is-empty-space"),
    ("what to cut first to fit one page", None, "one-page-fitting#priorities-for-cutting"),
    ("fresher with no internship what to lead with", "fresher", "fresher-guidance#lead-with-what-you-have"),
    ("campus placement resume tips", "fresher", "fresher-guidance#campus-placement-notes"),
    ("required versus preferred skills in a job posting", None, "job-description-analysis#required-and-preferred"),
    ("job requires a skill I do not have", None, "job-description-analysis#missing-skills"),
    ("how to tailor my resume for each job", None, "job-description-analysis#tailoring"),
    ("can the assistant invent a metric", None, ("truthfulness-rules#never-invent", "truthfulness-rules#placeholders-for-missing-numbers")),
    ("should a missing keyword be added to my resume", None, "truthfulness-rules#keywords-versus-experience"),
    ("backend developer keywords Kafka Redis", "backend", "roles-software#backend-developer"),
    ("frontend accessibility Core Web Vitals", "frontend", "roles-software#frontend-developer"),
    ("devops terraform kubernetes", "sde", "roles-software#devops-and-cloud"),
    ("power bi tableau dashboard analyst", "data-analyst", "roles-data-ai#data-analyst"),
    ("machine learning f1 baseline pytorch", "ml", "roles-data-ai#machine-learning-engineer"),
    ("retrieval augmented generation embeddings", "ml", "roles-data-ai#generative-ai-and-rag"),
    ("lead generation crm pipeline hubspot", "business-analyst", "roles-business#business-development-executive-bde"),
]


def test_structure():
    chunks = kb.load_chunks()
    assert len(chunks) >= 40
    ids = [c.id for c in chunks]
    assert len(ids) == len(set(ids)), "duplicate chunk ids"
    for c in chunks:
        assert 100 <= len(c.text) <= 1600, f"{c.id}: {len(c.text)} chars"
        assert all(r == "all" or r in kb.ROLES for r in c.roles), f"{c.id}: unknown role {c.roles}"


def test_retrieval_hits_expected_passage():
    misses = []
    for q, role, want in CASES:
        got = [c.id for c in kb.search(q, role=role, k=3)]
        wanted = (want,) if isinstance(want, str) else want
        if not any(w in got for w in wanted):
            misses.append((q, want, got))
    assert not misses, "retrieval missed:\n" + "\n".join(f"  {q!r} wanted {w}, got {g}" for q, w, g in misses)


def test_role_filter_excludes_other_roles():
    for c in kb.search("keywords and skills for the role", role="data-analyst", k=8):
        assert "all" in c.roles or "data-analyst" in c.roles, c.id
    for c in kb.search("keywords and skills for the role", role="backend", k=8):
        assert c.id.split("#")[0] != "roles-business"


def test_context_cites_its_sources():
    text, sources = kb.context_for("how do I fit one page", role="sde")
    assert sources and all(f"[{s['n']}]" in text for s in sources)


def test_guidance_never_tells_students_to_invent():
    body = " ".join(c.text for c in kb.load_chunks()).lower()
    for bad in ("fake a", "make up a", "lie about", "add keywords you do not have"):
        assert bad not in body


def test_api_search_endpoint():
    from fastapi.testclient import TestClient

    from app.api.routes import resume
    from app.main import app

    app.dependency_overrides[resume.get_effective_user_id] = lambda: "u1"
    try:
        c = TestClient(app)
        r = c.get("/api/resume/knowledge/search", params={"q": "fit my resume on one page", "role": "sde", "k": 2})
        assert r.status_code == 200 and r.json()["results"][0]["id"].startswith("one-page-fitting")
        assert c.get("/api/resume/knowledge/search", params={"q": "x", "role": "astronaut"}).status_code == 422
        assert c.get("/api/resume/knowledge/search", params={"q": " "}).status_code == 422
    finally:
        app.dependency_overrides.clear()
