"""Accuracy checks for the resume analyzer, with the AI off so results are reproducible.

Two kinds of test: extraction is compared with hand-written ground truth, and the score is checked to move the right way
when a resume gets better or worse (a score that cannot tell a strong resume from a weak one is not worth showing).
"""
from __future__ import annotations

import asyncio
import re
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent))

from app.schemas.resume_analysis import ResumeAnalysisTarget  # noqa: E402
from app.services import llm_analyzer as llm  # noqa: E402
from app.services import resume_facts as facts  # noqa: E402
from app.services.resume_analysis_service import ResumeAnalysisService  # noqa: E402
from app.services.resume_parser import ResumeParser  # noqa: E402
from resume_fixtures import FIXTURES, R1, R2, R3, R4, R5, R6  # noqa: E402


@pytest.fixture(autouse=True)
def ai_off(monkeypatch):
    async def boom(*_a, **_k):
        raise RuntimeError("AI off")

    for name in ("extract_jd", "extract_resume", "judge_skills"):
        monkeypatch.setattr(llm, name, boom)


class _Stub:
    id = "t"


def analyse(text_or_parsed, role="backend_engineer", jd=None):
    svc = ResumeAnalysisService()
    parsed = text_or_parsed if isinstance(text_or_parsed, dict) else ResumeParser().parse_text(text_or_parsed)
    target = ResumeAnalysisTarget(company="Acme", company_type="product", role=role, job_description=jd)
    found: dict = {}

    async def run():
        async for _ in svc._collect(target, parsed, found):
            pass

    asyncio.run(run())
    return svc._evaluate_resume(_Stub(), parsed, target, found), found


def ats(report, cid):
    return next((c for c in report.ats_compatibility.checks if c.id == cid), None)


# ---------------------------------------------------------------- extraction against ground truth
@pytest.mark.parametrize("fx", [f for f in FIXTURES if not f.get("columns")], ids=lambda f: f["name"])
def test_extraction_matches_ground_truth(fx):
    report, found = analyse(fx["text"], fx["role"])
    st, truth = found["structure"], fx["truth"]
    for key in ("education", "experience", "projects", "certifications"):
        assert len(st[key]) == truth[key], f"{key}: {len(st[key])} found, {truth[key]} expected"
    assert report.candidate.email == truth["email"]
    assert bool(report.candidate.phone) == truth["phone"]


def test_every_listed_skill_is_spotted():
    for fx in FIXTURES:
        spotted = {t.name for t in facts.TERMS if facts.term_in(fx["text"], t)}
        assert fx["truth"]["present"] <= spotted, f"{fx['name']}: missed {fx['truth']['present'] - spotted}"


def test_numeric_dates_are_read():
    _, found = analyse(FIXTURES[6]["text"], "data_engineer")
    assert found["structure"]["experience"][0]["dates"] == "06/2024 - 09/2024"


# ---------------------------------------------------------------- the score must move the right way
def test_strong_resume_outscores_weak_ones():
    strong, _ = analyse(R3["text"], R3["role"])
    for weak_fx in (R4, R5):
        weak, _ = analyse(weak_fx["text"], weak_fx["role"])
        assert strong.overall_score > weak.overall_score + 10, weak_fx["name"]


def test_listing_skills_without_showing_them_scores_lower():
    stuffed, _ = analyse(R4["text"], "backend_engineer")
    shown, _ = analyse(R1["text"], "backend_engineer")
    assert shown.overall_score > stuffed.overall_score
    assert any("never shown" in i.issue for i in stuffed.issues)


def test_showing_a_skill_in_a_project_raises_the_skill_score():
    listed = "Ann Lee\nann@example.com 9876543210\n\nSkills\nJava, SQL, Git\n\nProjects\nTodo App | HTML\n- Built a todo page\n"
    shown = "Ann Lee\nann@example.com 9876543210\n\nSkills\nJava, SQL, Git\n\nProjects\nTodo App | Java, SQL, Git\n- Built a todo service with Java and SQL, versioned in Git\n"
    a, _ = analyse(listed, "software_developer")
    b, _ = analyse(shown, "software_developer")
    skill = lambda r: next(x.value for x in r.score_breakdown if x.label == "Required Skills")  # noqa: E731
    assert skill(b) > skill(a)


def test_removing_numbers_lowers_the_measurable_results_check():
    base, _ = analyse(R2["text"], R2["role"])
    bare = re.sub(r"\d[\d,.%]*", "several", R2["text"].split("EDUCATION")[0]) + "EDUCATION" + R2["text"].split("EDUCATION")[1]
    worse, _ = analyse(bare, R2["role"])
    assert ats(base, "quantifiable").status == "pass"
    assert ats(worse, "quantifiable").status != "pass"
    assert worse.ats_compatibility.score < base.ats_compatibility.score


def test_weak_phrases_are_called_out():
    text = R2["text"].replace("Developed 4 Django", "Responsible for 4 Django").replace("Built a responsive", "Worked on a responsive")
    report, _ = analyse(text, R2["role"])
    assert ats(report, "weak_phrases").status == "warning"
    assert "responsible for" in " ".join(ats(report, "weak_phrases").detail.split()).lower()


def test_past_tense_verbs_outside_a_short_list_count():
    report, _ = analyse(R2["text"], R2["role"])
    assert ats(report, "action_verbs").status == "pass"  # includes "Wrote", "Collaborated", "Reduced"


def test_postgresql_shows_sql():
    report, _ = analyse(R2["text"], R2["role"])
    assert "SQL" not in [s.name for s in report.skill_matching.missing]
    sql = next(s for s in report.skill_matching.matched if s.name == "SQL")
    assert "Implied by PostgreSQL" in sql.evidence[0]


def test_personal_details_are_flagged():
    report, _ = analyse(R1["text"] + "\nDate of Birth: 12/03/2002\nMarital Status: Single\n", R1["role"])
    assert ats(report, "personal").status == "warning"
    clean, _ = analyse(R1["text"], R1["role"])
    assert ats(clean, "personal").status == "pass"


def test_profile_links_are_checked():
    with_links, _ = analyse(R1["text"], R1["role"])
    without, _ = analyse(R2["text"], R2["role"])
    assert ats(with_links, "links").status == "pass"
    assert ats(without, "links").status == "warning"


def test_mixed_date_styles_and_order_are_flagged():
    mixed = R2["text"].replace("Jan 2024 - Mar 2024", "01/2024 - 03/2024")
    report, _ = analyse(mixed, R2["role"])
    assert ats(report, "dates").status == "warning"
    ordered, _ = analyse(R2["text"], R2["role"])
    assert ats(ordered, "dates").status == "pass"


def test_two_columns_read_across_are_detected_in_pasted_text():
    report, _ = analyse(R6["text"], R6["role"])
    assert ats(report, "layout").status == "warning"


# ---------------------------------------------------------------- job descriptions
JD = """Backend Engineer
Required:
- Java and Spring Boot
- SQL and REST APIs
Preferred:
- Kafka
- Docker
"""


def test_job_description_splits_required_and_preferred():
    core, secondary = facts.requirements_from_jd(JD)
    assert {t.name for t in core} == {"Java", "Spring Boot", "SQL", "REST APIs"}
    assert {t.name for t in secondary} == {"Kafka", "Docker"}


def test_resume_matching_the_job_description_outscores_one_that_does_not():
    good, _ = analyse(R1["text"], "backend_engineer", JD)
    off, _ = analyse(R3["text"], "backend_engineer", JD)
    assert good.overall_score > off.overall_score + 15
    assert "Kafka" in [s.name for s in good.skill_matching.partial]


# ---------------------------------------------------------------- PDF layout (needs PyMuPDF only to build the test files)
fitz = pytest.importorskip("fitz")


def _pdf(columns: bool, link: str | None = None) -> bytes:
    doc = fitz.open()
    page = doc.new_page(width=595, height=842)
    page.insert_text((50, 50), "Meera Iyer", fontsize=16)
    page.insert_text((50, 68), "meera.iyer@example.com | +91 99887 76655", fontsize=10)
    if link:
        page.insert_text((50, 82), "LinkedIn", fontsize=10)
        page.insert_link({"kind": fitz.LINK_URI, "from": fitz.Rect(50, 72, 100, 86), "uri": link})
    left = [("EXPERIENCE", 1), ("Data Engineer Intern, DataWorks", 0), ("Jul 2024 - Dec 2024", 0), ("- Built ETL pipelines in Airflow moving 2M rows a day", 0),
            ("- Cut load time by 35% with partitioned Spark jobs", 0), ("EDUCATION", 1), ("B.Tech Computer Science, VIT Vellore", 0), ("2021 - 2025", 0),
            ("PROJECTS", 1), ("Sales Dashboard | Python, Pandas, Power BI", 0), ("- Visualised 3 years of sales for 5 regions", 0)]
    right = [("SKILLS", 1), ("Python", 0), ("SQL", 0), ("Spark", 0), ("AWS", 0), ("CERTIFICATIONS", 1), ("Google Data Analytics", 0), ("TOOLS", 1), ("Git", 0), ("Docker", 0)]
    items = left + right if not columns else None
    y = 110
    if columns:
        for t, h in left:
            page.insert_text((50, y), t, fontsize=11 if h else 9.5)
            y += 16
        y = 110
        for t, h in right:
            page.insert_text((360, y), t, fontsize=11 if h else 9.5)
            y += 16
    else:
        for t, h in items:  # type: ignore[union-attr]
            page.insert_text((50, y), t, fontsize=11 if h else 9.5)
            y += 16
    return doc.tobytes()


def test_two_column_pdf_is_read_column_by_column():
    parsed = ResumeParser().parse_pdf(_pdf(columns=True))
    assert parsed["layout"]["columns"] == 2
    assert "EXPERIENCE\nData Engineer Intern" in parsed["text"]
    report, found = analyse(parsed, "data_engineer")
    st = found["structure"]
    assert (len(st["education"]), len(st["experience"]), len(st["projects"]), len(st["certifications"])) == (1, 1, 1, 1)
    assert ats(report, "layout").status == "warning"  # the learner is still told the layout is risky


def test_single_column_pdf_is_left_alone():
    parsed = ResumeParser().parse_pdf(_pdf(columns=False))
    assert parsed["layout"]["columns"] == 1
    report, _ = analyse(parsed, "data_engineer")
    assert ats(report, "layout").status == "pass"


def test_hyperlink_targets_count_as_profile_links():
    parsed = ResumeParser().parse_pdf(_pdf(columns=False, link="https://www.linkedin.com/in/meera-iyer"))
    assert any("linkedin.com/in/meera-iyer" in u for u in parsed["layout"]["links"])
    report, _ = analyse(parsed, "data_engineer")
    assert ats(report, "links").status == "warning"  # LinkedIn found, GitHub not
    assert "LinkedIn" in ats(report, "links").detail
