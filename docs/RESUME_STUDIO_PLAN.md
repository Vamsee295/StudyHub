# Resume Studio plan

Goal: StudyHub owns the whole resume workflow, from the first line of LaTeX to an ATS-conscious one-page PDF,
without depending on Overleaf or outside resume tools.

## What exists (audit, Dec 2026)

| Area | Status | Where |
|---|---|---|
| LaTeX editor + real PDF preview | **Built (phase 1)** | `frontend/components/templates/LatexStudio.tsx`, `PdfPreview.tsx`, `frontend/lib/latex.ts` |
| Compile service (Tectonic, sandboxed) | **Built (phase 1)** | `backend/app/services/latex_service.py`, `POST /api/resume/latex/compile` |
| Role templates, one A4 page each | **Built (phase 2)**: SDE, Frontend, Backend, Full Stack, Data Analyst, ML, Business Analyst / BDE, Fresher | `frontend/lib/data/sampleResumes.ts` → `resumeToLatex()` |
| Keyword ATS check | Exists, keyword dictionary + role presets, works on structured resumes | `frontend/lib/ats.ts` |
| Resume Analyzer (PDF upload) | Exists: pypdf parsing, fact extraction, Groq analysis | `backend/app/services/resume_parser.py`, `resume_facts.py`, `llm_analyzer.py` |
| Assistant RAG | Exists: BM25 over Learn lessons + app guide, no embeddings | `backend/app/ai/rag.py` |
| LLM | Groq (default) or Ollama, via `backend/app/ai/provider` | |

## Decisions

- **Real PDF, not HTML.** Tectonic (XeTeX engine, single binary) compiles on the server; PDF.js draws it.
  `--untrusted` plus a source screen block shell escape and file access; 45 s limit; 2 parallel compiles;
  per-user rate limit; results cached by source hash.
- **A4, one page by default.** Templates end each section with a stretchable `\sectiongap`, so content
  spreads to fill the page; the studio warns when a compile runs past one page.
- **Our own templates.** Fictional, original sample content per role, written to ATS rules (single column,
  standard headings, selectable text, action verbs with numbers). No scraped resumes.
- **Account-synced documents.** Each resume's LaTeX source syncs through `studyhub_latex_docs_v1`.
- **No fine-tuning yet.** Groq is an inference provider; "training" here means a curated knowledge base,
  retrieval, structured prompts and an evaluation set. Fine-tune only if evaluations show a repeatable
  weakness that RAG and prompting cannot fix.

## Phases

1. **LaTeX Resume Studio**: done. Monaco (LaTeX highlighting, find/replace, undo, Ctrl+S), live PDF,
   zoom and fit controls, error list with line markers, resizable split, mobile tabs, Download PDF,
   Download TXT (.tex source), autosave to account.
2. **Template library**: done for 8 roles. Next: a blank template, and a "custom section" snippet menu.
3. **ATS engine**: done (`frontend/lib/ats.ts`, panel `AtsReportPanel.tsx`, evaluation `frontend/scripts/check-ats.ts`).
   - Reads the compiled PDF's text with PDF.js, so it grades exactly what a parser sees; rebuilds headings,
     wrapped bullets and the header from line positions.
   - Job description parsing: required vs preferred (by wording and "Nice to have:" blocks).
   - Each skill is *demonstrated* (used in an Experience/Projects bullet, quoted), *listed* (only in Skills)
     or *missing* ("add only if true"). Required skills weigh double.
   - 13 format and writing checks: one page, readable text, contact, standard headings, summary, action verbs,
     numbers, weak phrases, bullet length, first person, date consistency, verb variety, word count.
     Education/Skills bullets are not graded as achievements.
   - Score = 60% skills + 40% format, labelled a StudyHub estimate. Clicking a quoted line jumps to it in LaTeX.
   - Evaluation: 26 fixed cases plus every template PDF (`npx tsx scripts/check-ats.ts <pdf folder>`).
4. **RAG knowledge engine**: done (`backend/app/ai/resume_kb.py`, knowledge in `backend/data/resume_kb/*.md`,
   evaluation `backend/tests/test_resume_kb.py`).
   - 9 original guidance files, 51 passages: ATS fundamentals, resume writing, one-page fitting, fresher guidance,
     job-description analysis, truthfulness rules, and role guides (software, data and AI, business). Each file has
     `topic` and `roles` front matter; each `##` section is one chunk with a citable id (`file#section`).
   - Retrieval is BM25 (shared with the assistant, now with plural stemming) filtered by role and topic;
     embeddings are deferred until evaluations show BM25 misses. `context_for()` returns prompt-ready text plus
     numbered sources so answers can cite them.
   - `GET /api/resume/knowledge/search?q=&role=&topic=&k=` returns passages (authenticated).
   - Evaluation: 30 fixed questions with the passage that must be in the top 3, structure checks (unique ids,
     passage length, valid roles), role-filter checks, and a guard that the guidance never tells students to invent.
     Add a case here whenever a real question is answered badly.
   - To extend the knowledge: add or edit a `.md` file, run `python -m pytest tests/test_resume_kb.py`.
5. **AI resume assistant in the studio**: done (`backend/app/ai/resume_assist.py`, route `POST /api/ai/resume/assist`,
   UI `frontend/components/templates/AiAssistPanel.tsx`, `frontend/lib/resumeAi.ts`).
   - Actions: improve a bullet (cursor line), shorten (a bullet, or the three longest), write the summary.
   - The model only proposes. Each proposal is checked server-side against the student's own text and dropped if
     it adds a number, a skill from the dictionary (including skills that appear only in the job description), a
     stock claim ("scalable", "enhanced user experience"...), first person, or is unchanged/too long/not shorter.
     `[placeholders]` in brackets are allowed; missing figures come back as questions in `notes`.
   - Retrieval from the knowledge base supplies guidance and the sources are shown ("Guidance used").
   - The student sees original and suggestion with a word diff and accepts or rejects each one; accepting edits
     exactly that LaTeX line (escaped), Ctrl+Z undoes it, and a stale suggestion (line edited since) is refused.
   - Tests: `backend/tests/test_resume_assist.py` drives the guard with a model that tries to invent facts.
6. **Quality and deploy**: Render image now installs Tectonic and pre-fetches packages at build
   (`backend/Dockerfile`). Check Render memory/disk after deploy; move compile to its own service only
   if it competes with the API.

## Local development

Tectonic is looked up as `TECTONIC_PATH`, then `tectonic` on PATH, then `backend/.tools/tectonic(.exe)`
(git-ignored). The first compile downloads LaTeX packages (~1–3 minutes); later compiles take about 1 second.
