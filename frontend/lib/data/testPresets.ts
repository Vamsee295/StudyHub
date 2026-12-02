// Section formats of real campus tests, for the Aptitude Pacing Timer. Only numbers a source stated are here:
// `questions` is null when the sources give a time limit but no agreed question count. Reported by prep guides and
// candidate accounts on 2026-12-02, so a drive can differ; the admit card is the final word.

export interface TestPreset {
  id: string;
  company: string;
  section: string;
  minutes: number;
  questions: number | null;
  note: string;
  source: { title: string; url: string };
}

export const TEST_PRESETS: TestPreset[] = [
  {
    id: "goldman-aptitude",
    company: "Goldman Sachs",
    section: "Online aptitude (HackerRank)",
    minutes: 90,
    questions: 66,
    note: "One guide reports 66 multiple-choice questions with negative marking. Wrong answers cost marks, so skipping is a valid choice.",
    source: { title: "PlacementPreparation: Goldman Sachs test pattern", url: "https://www.placementpreparation.io/goldman-sachs/syllabus-and-test-pattern/" },
  },
  {
    id: "accenture-cognitive",
    company: "Accenture",
    section: "Cognitive and technical test",
    minutes: 90,
    questions: 90,
    note: "A candidate describes about 90 multiple-choice questions in 90 minutes, a minute each.",
    source: { title: "Glassdoor: Accenture ASE interview report", url: "https://www.glassdoor.com/Interview/Accenture-Interview-E4138-RVW88346338.htm" },
  },
  {
    id: "zoho-aptitude",
    company: "Zoho",
    section: "Aptitude round",
    minutes: 90,
    questions: 25,
    note: "Quantitative aptitude and reasoning, reported as 25 questions with no negative marking, so long problems get time.",
    source: { title: "FACE Prep: Zoho test pattern", url: "https://www.faceprep.in/article/zoho-test-pattern-in-detail/" },
  },
  {
    id: "tcs-nqt-foundation",
    company: "TCS",
    section: "NQT Foundation (numerical, verbal, reasoning)",
    minutes: 75,
    questions: 65,
    note: "About 75 minutes with no negative marking. Sources disagree on the count; one lists roughly 65 questions.",
    source: { title: "Great Learning: TCS NQT 2026 guide", url: "https://www.mygreatlearning.com/blog/tcs-nqt-preparation-guide-2026/" },
  },
  {
    id: "deloitte-online",
    company: "Deloitte USI",
    section: "Online assessment",
    minutes: 90,
    questions: null,
    note: "One 90-minute test with four sections and no negative marking. The question count is not published; set your own.",
    source: { title: "FACE Prep: Deloitte recruitment process", url: "https://faceprep.in/article/deloitte-recruitment-process-for-freshers-in-detail-face-prep/" },
  },
  {
    id: "hcl-online",
    company: "HCLTech",
    section: "Online assessment",
    minutes: 95,
    questions: null,
    note: "About 95 minutes across aptitude, technical and two coding questions. Sections vary, so set the count for the part you practise.",
    source: { title: "PlacementPreparation: HCL recruitment process", url: "https://www.placementpreparation.io/hcl/recruitment-process/" },
  },
];
