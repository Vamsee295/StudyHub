# Resume analyzer: how it works, how reliable it is

## How resume screening software works (what we reverse-engineered)

1. **Parse.** Pull text out of the PDF. Plain text extraction reads in the order the file stores text, so a two-column
   layout interleaves (left heading, right heading, left line, right line) and tables, headers and text in images are lost.
   This is the biggest real cause of resumes scoring badly in an applicant tracking system (ATS).
2. **Segment.** Split into sections by recognised headings (Education, Experience, Projects, Skills). Unusual headings or
   merged columns break this step.
3. **Extract entities.** Name, contact, employers, dates, schools, skills, normalised through a skill taxonomy with
   synonyms (JS = JavaScript) and implications (PostgreSQL shows SQL).
4. **Match.** Compare the skills found with the job's requirements. Better tools weight required over preferred skills and
   discount a skill that appears only in a list and not in any job or project.
5. **Check form and impact.** Dates, bullets that start with an action verb, numbers, filler phrases, links, length.

Real systems (Workday, Greenhouse, Lever and parser vendors) differ and are not public, so any analyzer, ours included, is an
estimate of what they look for, not their verdict.

## What we measured before changing anything

`backend/scripts/eval_resume_analyzer.py` runs 8 labelled resumes (`backend/tests/resume_fixtures.py`) through the pipeline with
the AI off. Findings on the old engine:

- Clean single-column resumes: sections, contacts and skills were found correctly (44 of 48 checks; skill recall 100%).
- **Two-column layouts failed silently**: every section came back empty and the report only said "headings missing".
- A skills section with unrelated PostgreSQL still reported **SQL as missing**.
- The action-verb check knew 21 verbs, so "Wrote", "Collaborated" and the like counted against the candidate.
- A resume that only listed 28 skills scored like one that used them; nothing separated claims from evidence.
- Only five ATS checks, none for layout, links, dates, filler wording or unneeded personal details.
- Numeric dates (06/2024) were not read; an unknown capitalised heading (TOOLS) was absorbed into the section above.

## What changed

- PDF parsing now reads positions: detects two columns and reads them column by column, counts images, and collects hyperlink
  addresses (a "LinkedIn" link text still gives its URL).
- Skills are credited by evidence: shown in a job or project counts fully, listed only counts 60%, implied by a related skill
  counts most of the way and says so.
- Skill taxonomy widened (about 40 more terms) with implications; job descriptions split into required and preferred, most
  repeated first.
- 11 ATS checks, each weighted: layout, contact, links, personal details, headings, length, action verbs (large verb list plus
  the past-tense rule), measurable results, filler phrases, bullet length, date style and order.
- New findings: skills listed but never shown, risky layout, unneeded personal details (date of birth, marital status).
- 25 tests (`backend/tests/test_resume_analyzer_accuracy.py`): extraction against ground truth, the score moving the right
  way when numbers are removed, skills are shown, or the job description changes, and generated one- and two-column PDFs.

## Can you rely on it?

- **Extraction and the form checks: yes for what is tested**, on text-based PDFs and pasted text. They are deterministic.
- **The overall score: as a guide, not a measurement.** The weights (35 skills, 20 keywords, 20 experience, 15 projects,
  5 education, 5 preferred) are a judgement, not fitted to real hiring outcomes; we have no labelled data on who was shortlisted.
  Use the score to compare your own versions of a resume and to find gaps, not to predict a company's decision.
- **The AI parts are not covered by these tests** (they need a provider key). Every AI-extracted entry is checked against the
  resume text, and the report says which parts the AI produced.
- Not handled: scanned or image-only PDFs (reported, not read), tables, text in images, non-English resumes, and the single
  letter languages C and R.

## Next

1. Run the same fixtures with the AI on and compare, once a key is available.
2. Collect real resumes (with consent) and shortlist outcomes to fit the weights.
3. Show the layout warning and "implied" evidence more prominently in the report page (the data is in the report already).
