"""
Resume Studio AI: proposals to improve one bullet, shorten one bullet, or write a summary.

The model only *proposes*. Every proposal is checked here against the text the student wrote, and dropped if it
adds a number, a skill or a stock claim that the student did not state, so a suggestion can reword but never
invent. The studio shows the survivors beside the original and the student accepts or rejects each one.
Guidance is retrieved from the resume knowledge base (app.ai.resume_kb) and the sources are returned.
"""
from __future__ import annotations

import re
from typing import Awaitable, Callable, Literal

from pydantic import BaseModel, Field, model_validator

from app.ai import resume_kb
from app.services.resume_facts import terms_in

Action = Literal["improve", "shorten", "summary"]

MAX_BULLET_WORDS = 40
FIRST_PERSON = re.compile(r"\b(I|my|me|myself)\b")
# claims a model likes to add that the student never said
STOCK_CLAIMS = [
    "improving performance", "enhanced user experience", "enhancing user experience", "improved user experience",
    "scalable", "seamless", "robust", "cutting-edge", "state-of-the-art", "best practices", "industry-leading",
    "highly efficient", "world-class", "significantly", "drastically",
]
_NUM = re.compile(r"\d[\d,]*(?:\.\d+)?")


class Proposal(BaseModel):
    text: str = Field(description="The rewritten text only, no quotes or labels")
    why: str = Field(default="", description="One short sentence: what is better and which rule it follows")


class ModelOut(BaseModel):
    proposals: list[Proposal] = Field(default_factory=list)
    notes: list[str] = Field(default_factory=list, description="Questions for the student, e.g. the real number of users")


class AssistIn(BaseModel):
    action: Action
    text: str = Field(default="", max_length=2500)           # the bullet, or (summary) the current summary, which may be empty
    context: str | None = Field(default=None, max_length=400)  # "Project name · stack" the bullet belongs to
    resume_text: str | None = Field(default=None, max_length=9000)  # full resume text, used for summaries
    role: str | None = None
    job: str | None = Field(default=None, max_length=6000)


    @model_validator(mode="after")
    def _needs_text(self):
        if self.action != "summary" and len(self.text.strip()) < 3:
            raise ValueError("select a bullet to improve first")
        if self.action == "summary" and not (self.resume_text or self.text).strip():
            raise ValueError("a summary needs the resume text")
        return self


class AssistOut(BaseModel):
    proposals: list[Proposal]
    notes: list[str]
    rejected: int = 0
    sources: list[dict] = Field(default_factory=list)


def _numbers(text: str) -> set[str]:
    text = re.sub(r"\[[^\]]*\]", " ", text)  # [number of users] is a placeholder, not a claim
    return {n.replace(",", "").rstrip(".") for n in _NUM.findall(text)}


def check(original: str, source: str, proposal: str, action: Action) -> str | None:
    """Why a proposal must be dropped, or None if it only rewords what the student wrote."""
    p = proposal.strip()
    if not p:
        return "empty"
    if p.lower() == original.strip().lower():
        return "unchanged"
    new_numbers = _numbers(p) - _numbers(source)
    if new_numbers:
        return f"invents numbers: {', '.join(sorted(new_numbers))}"
    new_skills = {t.name for t in terms_in(p)} - {t.name for t in terms_in(source)}
    if new_skills:
        return f"adds skills the student did not state: {', '.join(sorted(new_skills))}"
    low_src = source.lower()
    for phrase in STOCK_CLAIMS:
        if phrase in p.lower() and phrase not in low_src:
            return f"adds a claim the student did not make: {phrase}"
    if FIRST_PERSON.search(p):
        return "uses first person"
    words = len(p.split())
    if action in ("improve", "shorten") and words > MAX_BULLET_WORDS:
        return "too long for a bullet"
    if action == "shorten" and words >= len(original.split()):
        return "not shorter"
    if action == "summary" and words > 55:
        return "summary too long"
    return None


SYSTEM = """You help a student improve one part of their ATS-friendly resume. You only propose rewrites; the student decides.
Hard rules:
- Use only facts in the text you are given. Never add numbers, tools, results, features, employers or claims that are not there.
- If a number or result would make it stronger but is missing, do not invent it: either leave it out or use a placeholder in square brackets like [number of users], and put a question for the student in "notes".
- Start bullets with a strong past-tense action verb. No "I", "my", "responsible for", "worked on" or "helped with".
- Keep abbreviations and tool names exactly as given.
- Give the best 2 or 3 different rewrites. Each "why" is one short sentence.
Reply as JSON: {"proposals":[{"text":"...","why":"..."}],"notes":["..."]}"""

TASKS = {
    "improve": "Rewrite this resume bullet to be clearer and stronger: action verb, what was done, how, result. Keep every fact.",
    "shorten": "Shorten this bullet so the page can fit on one A4 page. Keep every fact that matters; cut filler and repeated wording. Each rewrite must be clearly shorter.",
    "summary": "Write a two-line professional summary (at most 40 words) for the target role, using only facts from the resume text.",
}
TOPIC_QUERY = {
    "improve": "how to write a strong bullet point action verbs numbers",
    "shorten": "fit resume on one page what to cut",
    "summary": "write the summary section at the top",
}

Ask = Callable[[list[dict[str, str]]], Awaitable[ModelOut]]


async def assist(req: AssistIn, ask: Ask) -> AssistOut:
    guidance, sources = resume_kb.context_for(TOPIC_QUERY[req.action], role=req.role, k=2)
    rules, _ = resume_kb.context_for("never invent keywords versus experience rewrite limits", k=1, topic="integrity")
    parts = [TASKS[req.action]]
    if req.action == "summary":
        parts.append(f"RESUME TEXT:\n{req.resume_text or req.text}")
        if req.text.strip() and req.resume_text:
            parts.append(f"CURRENT SUMMARY:\n{req.text}")
    else:
        parts.append(f"BULLET:\n{req.text}")
        if req.context:
            parts.append(f"IT BELONGS TO: {req.context}")
    if req.role:
        parts.append(f"TARGET ROLE: {req.role}")
    if req.job:
        parts.append(f"JOB DESCRIPTION (use its wording only where my text already shows the same thing; never add its skills):\n{req.job[:2500]}")
    parts.append(f"GUIDANCE FROM STUDYHUB:\n{guidance}\n\n{rules}")
    out = await ask([{"role": "system", "content": SYSTEM}, {"role": "user", "content": "\n\n".join(parts)}])

    # the facts a proposal may use: the student's own text, never the job description or the guidance
    source = req.resume_text if req.action == "summary" and req.resume_text else req.text
    source = f"{source}\n{req.context or ''}"
    kept: list[Proposal] = []
    rejected = 0
    seen: set[str] = set()
    for p in out.proposals:
        key = p.text.strip().lower()
        if key in seen or check(req.text, source, p.text, req.action):
            rejected += 1
            continue
        seen.add(key)
        kept.append(Proposal(text=p.text.strip(), why=p.why.strip()))
    return AssistOut(proposals=kept[:3], notes=[n.strip() for n in out.notes if n.strip()][:4], rejected=rejected, sources=sources)
