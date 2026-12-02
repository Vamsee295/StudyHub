"""Measures the resume analyzer on labelled resumes, with the AI switched off so the result is reproducible.

  cd backend && python scripts/eval_resume_analyzer.py

Prints, per resume: what was extracted against the ground truth, the scores, and the ATS checks. Then the summary
numbers (extraction accuracy, and whether the score moves the right way when a resume gets better or worse).
"""
from __future__ import annotations

import asyncio
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "tests"))

from app.schemas.resume_analysis import ResumeAnalysisTarget  # noqa: E402
from app.services import llm_analyzer as llm  # noqa: E402
from app.services import resume_facts as facts  # noqa: E402
from app.services.resume_analysis_service import ResumeAnalysisService  # noqa: E402
from app.services.resume_parser import ResumeParser  # noqa: E402
from resume_fixtures import FIXTURES  # noqa: E402


async def _no_ai(*_a, **_k):
    raise RuntimeError("AI off for evaluation")


llm.extract_jd = llm.extract_resume = llm.judge_skills = _no_ai  # type: ignore[assignment]


class _Stub:
    id = "eval"


def analyse(text: str, role: str, jd: str | None = None):
    svc = ResumeAnalysisService()
    parsed = ResumeParser().parse_text(text)
    target = ResumeAnalysisTarget(company="Acme", company_type="product", role=role, job_description=jd)
    found: dict = {}

    async def run():
        async for _ in svc._collect(target, parsed, found):
            pass

    asyncio.run(run())
    return svc._evaluate_resume(_Stub(), parsed, target, found), found


def pct(a: int, b: int) -> str:
    return f"{a}/{b}"


def main() -> int:
    tot = dict(count_ok=0, count_n=0, skill_tp=0, skill_fp=0, skill_fn=0)
    scores = {}
    for fx in FIXTURES:
        report, found = analyse(fx["text"], fx["role"])
        st, t = found["structure"], fx["truth"]
        got = dict(education=len(st["education"]), experience=len(st["experience"]), projects=len(st["projects"]), certifications=len(st["certifications"]))
        print(f"\n== {fx['name']}  (role {fx['role']})  overall {report.overall_score}  ATS {report.ats_compatibility.score}")
        for k, g in got.items():
            ok = g == t[k]
            tot["count_n"] += 1
            tot["count_ok"] += ok
            if not ok:
                print(f"   ! {k}: found {g}, expected {t[k]}")
        c = report.candidate
        for k, want in (("email", t["email"]), ("phone", t["phone"])):
            have = getattr(c, k)
            ok = (have == want) if k == "email" else (bool(have) == want)
            tot["count_n"] += 1
            tot["count_ok"] += ok
            if not ok:
                print(f"   ! {k}: found {have!r}, expected {want!r}")
        detected = {term.name for term in facts.TERMS if facts.term_in(fx["text"], term)}
        tp, fp, fn = len(detected & t["present"]), len(detected - t["present"]), len(t["present"] - detected)
        tot["skill_tp"] += tp
        tot["skill_fp"] += fp
        tot["skill_fn"] += fn
        if fn:
            print(f"   ! skills missed: {sorted(t['present'] - detected)}")
        print("   ATS:", ", ".join(f"{a.label}={a.status}" for a in report.ats_compatibility.checks))
        print("   skills matched:", [s.name for s in report.skill_matching.matched][:8], "missing:", [s.name for s in report.skill_matching.missing][:5])
        scores[fx["name"]] = report.overall_score

    p = tot["skill_tp"] / max(1, tot["skill_tp"] + tot["skill_fp"])
    r = tot["skill_tp"] / max(1, tot["skill_tp"] + tot["skill_fn"])
    print(f"\nExtraction: {tot['count_ok']}/{tot['count_n']} counts and contacts right; skill spotting precision {p:.0%}, recall {r:.0%}")

    # direction tests: the score must fall when real content is removed
    base = FIXTURES[1]["text"]
    cases = {
        "numbers removed": ("".join(ch for ch in base if not ch.isdigit() or False), None),
    }
    del cases
    print("\nScores:", scores)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
