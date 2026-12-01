"""The resume assistant may reword what the student wrote but never add facts. These cases drive the guard with a
stand-in model that tries to invent things, and check what survives."""
import asyncio

from app.ai.resume_assist import AssistIn, ModelOut, Proposal, assist, check

BULLET = "made a chat app with react and node, 200 users tested it"
CONTEXT = "Chat App · React, Node.js, Socket.IO"


def run(action, text, proposals, **kw):
    seen = {}

    async def ask(messages):
        seen["messages"] = messages
        return ModelOut(proposals=[Proposal(text=t, why="w") for t in proposals], notes=["How many rooms?"])

    out = asyncio.run(assist(AssistIn(action=action, text=text, **kw), ask))
    return out, seen["messages"]


def test_keeps_a_faithful_rewrite():
    out, _ = run("improve", BULLET, ["Built a chat app in React and Node.js, load-tested with 200 users"], context=CONTEXT)
    assert len(out.proposals) == 1 and out.rejected == 0
    assert out.notes == ["How many rooms?"]


def test_drops_invented_numbers():
    out, _ = run("improve", BULLET, ["Built a chat app in React and Node.js used by 5,000 students"], context=CONTEXT)
    assert out.proposals == [] and out.rejected == 1


def test_placeholders_are_not_claims():
    out, _ = run("improve", BULLET, ["Built a chat app in React and Node.js, serving [number of users] students"], context=CONTEXT)
    assert len(out.proposals) == 1


def test_drops_skills_the_student_never_stated():
    out, _ = run("improve", BULLET, ["Built a chat app in React, Node.js and Docker, tested with 200 users"], context=CONTEXT)
    assert out.proposals == [] and out.rejected == 1


def test_job_description_skills_cannot_leak_in():
    out, _ = run(
        "improve", BULLET, ["Built a chat app in React and Node.js with MongoDB, tested with 200 users"],
        context=CONTEXT, job="Must have MongoDB and Docker",
    )
    assert out.proposals == []


def test_context_counts_as_the_students_own_words():
    out, _ = run("improve", BULLET, ["Built a Socket.IO chat app in React and Node.js, tested with 200 users"], context=CONTEXT)
    assert len(out.proposals) == 1


def test_drops_stock_claims_first_person_unchanged_and_empty():
    out, _ = run(
        "improve", BULLET,
        [
            "Built a scalable chat app in React and Node.js, tested with 200 users",
            "I built a chat app in React and Node.js, tested with 200 users",
            BULLET,
            "   ",
        ],
        context=CONTEXT,
    )
    assert out.proposals == [] and out.rejected == 4


def test_duplicates_are_collapsed_and_capped_at_three():
    good = ["Built a chat app in React and Node.js, tested with 200 users"] * 2 + [
        f"Created chat app variant {w} with React and Node.js for 200 users" for w in ("alpha", "beta", "gamma", "delta")
    ]
    out, _ = run("improve", BULLET, good, context=CONTEXT)
    assert len(out.proposals) == 3


def test_shorten_must_be_shorter():
    long_bullet = "Built a chat application using React on the front end and Node.js on the back end that supported 200 users in real time"
    out, _ = run("shorten", long_bullet, [long_bullet + " today", "Built a React and Node.js chat app supporting 200 users in real time"])
    assert [p.text for p in out.proposals] == ["Built a React and Node.js chat app supporting 200 users in real time"]


def test_summary_may_use_resume_facts_but_not_invent():
    resume = "Riya Sen\nEducation\nB.Tech CSE 2026, CGPA 8.4\nExperience\nBuilt a REST API in Java that served 2,000 requests per second\nSkills\nJava, MySQL"
    out, msgs = run(
        "summary", "", ["Final-year CSE student who builds Java REST APIs, with a 2,000 requests-per-second service", "Student with 3 years of Kubernetes experience"],
        resume_text=resume, role="backend",
    )
    assert [p.text.split()[0] for p in out.proposals] == ["Final-year"] and out.rejected == 1
    assert "RESUME TEXT" in msgs[1]["content"] and "never add" in msgs[0]["content"].lower()


def test_prompt_carries_guidance_and_returns_its_sources():
    out, msgs = run("improve", BULLET, ["Built a chat app in React and Node.js, tested with 200 users"], context=CONTEXT, role="fullstack")
    assert "GUIDANCE FROM STUDYHUB" in msgs[1]["content"]
    assert out.sources and all("#" in s["id"] for s in out.sources)


def test_check_reasons():
    assert check("a b c", "a b c 5", "Built 9 things", "improve").startswith("invents numbers")
    assert check("a b c", "a b c", "x " * 41, "improve") == "too long for a bullet"
