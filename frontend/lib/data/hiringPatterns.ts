// How each company hires freshers, researched from candidate reports and prep guides on 2026-12-02.
// Company hiring pages are thin, so every entry says how well its sources agree and lists them. Round names and
// timings are what those sources report, not a promise: drives differ by campus and year, and the invitation
// email is the final word. Coding-question topics are NOT written here; they are computed from real reported
// questions (companyIndex.json), see CompanyPlaybook.

export type Area = "dsa" | "aptitude" | "reasoning" | "verbal" | "core" | "programming" | "behavioural" | "design";

export interface PatternRound {
  name: string;
  detail: string;
  areas: Area[];
}
export interface HiringPattern {
  id: string; // company id in companyIndex.json
  roles: string;
  /** "consistent": the sources describe the same process. "mixed": they disagree on rounds or timings. */
  agreement: "consistent" | "mixed";
  rounds: PatternRound[];
  eligibility?: string;
  watch: string; // what varies or is unconfirmed
  sources: { title: string; url: string; official?: boolean }[];
}

export const PATTERNS_CHECKED = "2026-12-02";

/** Where to study each area on StudyHub. */
export const AREA_STUDY: Record<Area, { label: string; courses: { slug: string; title: string }[] }> = {
  dsa: { label: "Data structures & algorithms", courses: [{ slug: "dsa", title: "DSA course" }] },
  aptitude: { label: "Quantitative aptitude", courses: [{ slug: "quantitative-aptitude", title: "Quantitative aptitude" }] },
  reasoning: { label: "Logical reasoning", courses: [{ slug: "logical-reasoning", title: "Logical reasoning" }] },
  verbal: { label: "Verbal & communication", courses: [{ slug: "verbal-ability", title: "Verbal ability" }] },
  core: { label: "Core CS", courses: [{ slug: "dbms", title: "DBMS" }, { slug: "sql", title: "SQL" }, { slug: "os", title: "Operating systems" }, { slug: "oop", title: "OOP" }, { slug: "computer-networks", title: "Computer networks" }] },
  programming: { label: "Programming & pseudocode", courses: [{ slug: "programming-fundamentals", title: "Programming fundamentals" }] },
  behavioural: { label: "Behavioural & HR", courses: [] },
  design: { label: "Machine coding & design", courses: [{ slug: "oop", title: "OOP" }, { slug: "system-design", title: "System design" }] },
};

export const HIRING_PATTERNS: HiringPattern[] = [
  {
    id: "tcs-prime",
    roles: "Ninja, Digital and Prime (Digital and Prime need the Advanced section)",
    agreement: "consistent",
    rounds: [
      { name: "NQT Foundation", detail: "About 75 minutes: numerical ability, verbal ability and reasoning ability. No negative marking reported.", areas: ["aptitude", "verbal", "reasoning"] },
      { name: "NQT Advanced", detail: "About 115 minutes: advanced quantitative and reasoning questions plus an advanced coding section. Mandatory for Digital and Prime offers.", areas: ["aptitude", "reasoning", "programming", "dsa"] },
      { name: "Interviews", detail: "Shortlisted candidates move to technical and HR interviews.", areas: ["core", "behavioural"] },
    ],
    watch: "Sources disagree on how many questions each part has and whether Ninja needs Advanced. Check TCS's own NQT notice.",
    sources: [
      { title: "Great Learning: TCS NQT 2026 preparation guide", url: "https://www.mygreatlearning.com/blog/tcs-nqt-preparation-guide-2026/" },
      { title: "FACE Prep: TCS NQT exam pattern 2026", url: "https://www.faceprep.in/article/tcs-exam-pattern/" },
      { title: "PrepInsta: TCS NQT detailed syllabus", url: "https://prepinsta.com/tcs-nqt/syllabus/" },
    ],
  },
  {
    id: "infosys",
    roles: "Systems Engineer; Specialist Programmer and Digital Specialist Engineer through HackWithInfy",
    agreement: "mixed",
    rounds: [
      { name: "Online test", detail: "Quantitative aptitude, logical reasoning, verbal ability and coding; the Systems Engineer track leans on aptitude. Remote proctoring for off-campus, sometimes in person on campus.", areas: ["aptitude", "reasoning", "verbal", "programming"] },
      { name: "Technical interview", detail: "Core CS, programming and your projects.", areas: ["core", "dsa"] },
      { name: "HR interview", detail: "Communication, motivation and relocation.", areas: ["behavioural"] },
      { name: "HackWithInfy (separate route)", detail: "Three stages: Starting Block, Qualifiers and Grand Finale. It is the more reliable way into the higher-paid Specialist Programmer interviews.", areas: ["dsa"] },
    ],
    eligibility: "One 2026 guide lists at least 60% or 6.0 CGPA in Class 10, Class 12 and graduation, with no active backlogs.",
    watch: "Guides disagree on the number of tracks and sections. None is official Infosys material; use the Infosys careers site and your registered email.",
    sources: [
      { title: "Unstop: Infosys recruitment process", url: "https://unstop.com/blog/infosys-recruitment-process/amp" },
      { title: "FACE Prep: Infosys campus experience", url: "https://faceprep.in/article/infosys-campus-experience/" },
      { title: "PrepInsta: Infosys recruitment process 2026", url: "https://prepinsta.com/infosys/recruitment-process/" },
      { title: "Medium: HackWithInfy guide", url: "https://medium.com/@pravallikaseshasai/hackwithinfy-guide-rounds-questions-how-i-landed-the-dse-role-bc4f64db465d" },
    ],
  },
  {
    id: "wipro",
    roles: "Project Engineer (Elite NLTH) and Turbo",
    agreement: "mixed",
    rounds: [
      { name: "Aptitude", detail: "Quantitative, logical and verbal questions, reported at about 48 to 60 minutes.", areas: ["aptitude", "reasoning", "verbal"] },
      { name: "Written communication", detail: "One essay of 200 to 400 words in about 20 minutes, marked on clarity, structure, grammar and relevance.", areas: ["verbal"] },
      { name: "Coding", detail: "Two problems in about 60 minutes. Some drives run a shorter test with no coding.", areas: ["programming", "dsa"] },
      { name: "Technical and HR interviews", detail: "Technical interview on programming and core CS, then HR.", areas: ["core", "behavioural"] },
    ],
    watch: "Wipro's public NTH page is for 2023. Whether your drive includes coding varies; read the admit card.",
    sources: [
      { title: "FACE Prep: Wipro NLTH 2026 pattern", url: "https://faceprep.in/article/wipro-nlth-2026-registration-dates-and-test-pattern/" },
      { title: "Jobrise: Wipro Elite NLTH 2026", url: "https://jobrise.io/en/blog/wipro-elite-nlth-2026-pattern/" },
      { title: "DesignGurus: Wipro Elite NTH test pattern", url: "https://www.designgurus.io/answers/detail/what-is-the-wipro-elite-nth-test-pattern" },
    ],
  },
  {
    id: "accenture",
    roles: "Associate Software Engineer (ASE) and Advanced ASE",
    agreement: "mixed",
    rounds: [
      { name: "Cognitive and technical test", detail: "Around 90 multiple-choice questions in about 90 minutes: aptitude, reasoning, programming fundamentals, SQL and OOP basics.", areas: ["aptitude", "reasoning", "programming", "core"] },
      { name: "Coding", detail: "Two or three programming problems.", areas: ["programming", "dsa"] },
      { name: "Communication assessment", detail: "An automated voice and text test of spoken and written English.", areas: ["verbal"] },
      { name: "Technical and HR panel", detail: "A short combined interview of 15 to 30 minutes on your projects and fundamentals.", areas: ["core", "behavioural"] },
    ],
    watch: "Mostly from Glassdoor reports, some from 2023 and 2024; there is no official Accenture description of these stages.",
    sources: [
      { title: "Glassdoor: Accenture ASE interview reports", url: "https://www.glassdoor.com/Interview/Accenture-Interview-E4138-RVW88346338.htm" },
      { title: "Glassdoor: Accenture interview, 2026 report", url: "https://www.glassdoor.com/Interview/Accenture-Interview-E4138-RVW93612323.htm" },
    ],
  },
  {
    id: "cognizant",
    roles: "GenC, GenC Pro and GenC Next",
    agreement: "mixed",
    rounds: [
      { name: "Communication assessment", detail: "An automated English test, including reading sentences aloud.", areas: ["verbal"] },
      { name: "Aptitude", detail: "Numerical ability, verbal reasoning and logical reasoning; some drives add game-based sections.", areas: ["aptitude", "reasoning", "verbal"] },
      { name: "Technical assessment", detail: "A skill-cluster based test (programming, databases and similar), then a technical interview.", areas: ["programming", "core", "dsa"] },
    ],
    watch: "Dates and section lists on prep sites come from earlier cycles. Offers depend on interview performance.",
    sources: [
      { title: "Unstop: Cognizant GenC hiring process", url: "https://unstop.com/blog/cognizant-genc-hiring-process/amp" },
      { title: "Freshersnow: GenC 2026 syllabus and exam pattern", url: "https://www.freshersnow.com/cognizant-genc-syllabus-and-exam-pattern/" },
      { title: "PlacementPreparation: Cognizant GenC recruitment process", url: "https://www.placementpreparation.io/cognizant-genc/recruitment-process/" },
    ],
  },
  {
    id: "capgemini",
    roles: "Analyst and Senior Analyst (Exceller)",
    agreement: "mixed",
    rounds: [
      { name: "Online assessment", detail: "Pseudocode, quantitative aptitude, game-based aptitude, English and behavioural profiling. A January 2026 report mentions 40 technical MCQs and a cognitive test.", areas: ["programming", "aptitude", "reasoning", "verbal"] },
      { name: "Coding", detail: "Two coding questions in some drives.", areas: ["programming", "dsa"] },
      { name: "Technical and HR interviews", detail: "Technical interview, then HR.", areas: ["core", "behavioural"] },
    ],
    eligibility: "FACE Prep lists at least 60% or 6.0 CGPA with no active backlogs.",
    watch: "Capgemini does not publish one fixed pattern; sources even disagree on whether the essay round still exists.",
    sources: [
      { title: "FACE Prep: Capgemini recruitment pattern", url: "https://faceprep.in/article/capgemini-recruitment-pattern-and-about-the-company/" },
      { title: "PrepInsta: Capgemini recruitment process", url: "https://prepinsta.com/capgemini-recruitment-process/" },
      { title: "Unstop: Capgemini recruitment process", url: "https://unstop.com/blog/capgemini-recruitment-process/amp" },
    ],
  },
  {
    id: "hcl",
    roles: "Graduate Engineer Trainee",
    agreement: "mixed",
    rounds: [
      { name: "Online assessment", detail: "About 95 minutes on an AI-proctored platform: verbal, logical and quantitative sections, technical fundamentals and two coding questions.", areas: ["aptitude", "reasoning", "verbal", "programming", "dsa"] },
      { name: "Technical interview", detail: "DSA, OOP, DBMS, OS, networking, plus your projects and internships.", areas: ["core", "dsa"] },
      { name: "HR interview", detail: "Communication and fit. Some recent reports add an automated communication call.", areas: ["behavioural", "verbal"] },
    ],
    eligibility: "FACE Prep: BE/BTech in CSE, IT, ECE or EEE with at least 60% throughout and no active backlogs.",
    watch: "Group discussion appears in older reports but one 2026 guide says it is no longer part of the process.",
    sources: [
      { title: "FACE Prep: HCL recruitment pattern", url: "https://www.faceprep.in/article/hcl-recruitment-pattern-online-written-test-technical-hr-round/" },
      { title: "PlacementPreparation: HCL recruitment process", url: "https://www.placementpreparation.io/hcl/recruitment-process/" },
      { title: "Unstop: HCL recruitment process", url: "https://unstop.com/blog/hcl-recruitment-process/amp" },
    ],
  },
  {
    id: "tech-mahindra",
    roles: "Associate Software Engineer",
    agreement: "mixed",
    rounds: [
      { name: "Online test", detail: "A proctored, elimination-level test: logical reasoning, quantitative aptitude and verbal or essay writing, plus programming and CS multiple-choice questions and an automata coding task in some drives.", areas: ["aptitude", "reasoning", "verbal", "programming"] },
      { name: "Psychometric or communication test", detail: "Reported by some guides (86 questions in 25 minutes) and not used for elimination.", areas: ["behavioural"] },
      { name: "Technical interview", detail: "About 30 to 45 minutes on subject knowledge and coding.", areas: ["core", "dsa"] },
      { name: "HR interview", detail: "Communication, culture fit and why Tech Mahindra.", areas: ["behavioural"] },
    ],
    watch: "Guides describe four to five stages and different test sections; the campus notice is authoritative.",
    sources: [
      { title: "PlacementPreparation: Tech Mahindra recruitment process", url: "https://www.placementpreparation.io/tech-mahindra/recruitment-process/" },
      { title: "FACE Prep: Tech Mahindra placement process", url: "https://faceprep.in/article/tech-mahindra-placement-process/" },
      { title: "CareerIndia: Tech Mahindra campus hiring 2026", url: "https://www.careerindia.com/tips/tech-mahindra-campus-hiring-2026-essential-skills-resume-tips-and-interview-preparation-guide-for-freshers-011-62587.html" },
    ],
  },
  {
    id: "deloitte",
    roles: "Analyst (USI)",
    agreement: "mixed",
    rounds: [
      { name: "Online assessment", detail: "A single 90-minute test with four sections (analytical thinking, logical reasoning, verbal ability and more). No negative marking reported.", areas: ["aptitude", "reasoning", "verbal"] },
      { name: "Technical and HR interview", detail: "One combined interview of 15 to 25 minutes: resume walk-through, situational questions and sometimes an easy to moderate DSA problem.", areas: ["behavioural", "dsa", "core"] },
    ],
    watch: "One candidate describes a JAM and HR format instead. Other Deloitte entities and countries run different processes.",
    sources: [
      { title: "FACE Prep: Deloitte recruitment process for freshers", url: "https://faceprep.in/article/deloitte-recruitment-process-for-freshers-in-detail-face-prep/" },
      { title: "Glassdoor: Deloitte interview report", url: "https://www.glassdoor.com/Interview/Deloitte-Interview-E2763-RVW102270224.htm" },
    ],
  },
  {
    id: "amazon",
    roles: "SDE-1 and SDE intern",
    agreement: "mixed",
    rounds: [
      { name: "Online assessment", detail: "Two coding problems (easy to hard) in about 75 to 80 minutes in recent reports, then a work simulation and a work-style (behavioural) assessment. A new AI-assisted debugging task is reported for some candidates.", areas: ["dsa", "programming", "behavioural"] },
      { name: "Virtual interview loop", detail: "Technical interviews on data structures and algorithms, each with Leadership Principles questions.", areas: ["dsa", "behavioural"] },
      { name: "Bar Raiser", detail: "A senior interviewer. Some 2025 candidates got a low-level or basic system design problem; others did not.", areas: ["design", "behavioural"] },
    ],
    watch: "Amazon states the OA needs no Amazon-specific knowledge. Question counts and timings vary by candidate and year.",
    sources: [
      { title: "Amazon: Online assessment prep for SDE roles", url: "https://www.amazon.jobs/content/en/how-we-hire/university/sde-oa", official: true },
      { title: "Amazon: SDE II online assessment prep", url: "https://amazon.jobs/content/en/how-we-hire/sde-ii-oa-prep", official: true },
      { title: "Simplify: Amazon new grad interview guide", url: "https://simplify.jobs/blog/amazon-swe-interview-new-grads" },
      { title: "LeetCode Discuss: Amazon SDE online assessment 2026", url: "https://leetcode.com/discuss/post/8444926/amazon-sde-online-assessment-2026-recent-etbq/" },
    ],
  },
  {
    id: "microsoft",
    roles: "Software Engineer (new grad and intern)",
    agreement: "mixed",
    rounds: [
      { name: "Online assessment", detail: "Coding problems, often two, on arrays, strings and dynamic programming; some drives skip it.", areas: ["dsa"] },
      { name: "Technical interviews", detail: "Two or three rounds of 45 to 60 minutes, mostly data structures and algorithms, each with a discussion of your projects.", areas: ["dsa", "behavioural"] },
      { name: "HR round", detail: "30 to 45 minutes on fit and motivation.", areas: ["behavioural"] },
    ],
    watch: "System design shows up mainly for senior levels. Reports range from two weeks to two months for the whole process.",
    sources: [
      { title: "FACE Prep: Microsoft recruitment process for freshers", url: "https://www.faceprep.in/article/microsoft-recruitment-process-for-freshers-faceprep/" },
      { title: "Glassdoor: Microsoft interview reports (India)", url: "https://www.glassdoor.co.in/Interview/Microsoft-Interview-E1651-RVW99886749.htm" },
      { title: "Microsoft Careers: student interviewing tips", url: "https://careers.microsoft.com/v2/global/en/hiring-tips/student-interviewing", official: true },
    ],
  },
  {
    id: "google",
    roles: "Software Engineer, University Graduate",
    agreement: "mixed",
    rounds: [
      { name: "Online coding assessment", detail: "A timed test, reported as two questions in 90 minutes. Not every candidate gets one.", areas: ["dsa"] },
      { name: "Coding interviews", detail: "Data structures and algorithms, with graph and tree problems reported often; two rounds can land on the same day.", areas: ["dsa"] },
      { name: "Googleyness", detail: "A behavioural round on teamwork, conflict and ambiguity.", areas: ["behavioural"] },
    ],
    watch: "Candidate reports only: there is no official description for India new-grad hiring, and the hiring-committee step is unverified. Glassdoor puts the average at about 75 days.",
    sources: [
      { title: "LeetCode Discuss: Google University Graduate 2026, India", url: "https://leetcode.com/discuss/post/7371064/" },
      { title: "Google: Preparing for technical internship interviews (PDF)", url: "https://services.google.com/fh/files/misc/preparing_for_google_technical_internship_interviews.pdf", official: true },
    ],
  },
  {
    id: "adobe",
    roles: "Member of Technical Staff (campus and intern)",
    agreement: "mixed",
    rounds: [
      { name: "Online assessment", detail: "Coding and aptitude; for interns Adobe lists debugging, coding and aptitude. One guide reports 2 to 3 coding problems plus technical MCQs in 90 to 120 minutes.", areas: ["dsa", "aptitude", "programming"] },
      { name: "Technical interviews", detail: "Two or three rounds on data structures and algorithms; some candidates also report OS, DBMS and OOP.", areas: ["dsa", "core"] },
      { name: "Hiring manager and HR", detail: "Project deep-dive, behavioural questions and why Adobe.", areas: ["behavioural"] },
    ],
    watch: "The campus funnel is small, and the most detailed source is a low-reliability aggregator. Older reports describe a gamified round or group discussion.",
    sources: [
      { title: "Unstop: Adobe recruitment process", url: "https://unstop.com/blog/adobe-recruitment-process/amp" },
      { title: "Glassdoor: Adobe interview report", url: "https://www.glassdoor.co.in/Interview/Adobe-Interview-E1090-RVW83591243.htm" },
    ],
  },
  {
    id: "flipkart",
    roles: "SDE-1",
    agreement: "mixed",
    rounds: [
      { name: "Online coding test (some drives)", detail: "A March 2026 report describes 90 minutes with three data-structure problems; most teams start directly with machine coding.", areas: ["dsa"] },
      { name: "Machine coding", detail: "Build a small working system with clean object-oriented code, reported at about 90 minutes plus an explanation.", areas: ["design", "programming"] },
      { name: "DSA round", detail: "Around 45 minutes, one or two problems.", areas: ["dsa"] },
      { name: "Hiring manager", detail: "Past projects and behavioural questions.", areas: ["behavioural"] },
    ],
    watch: "Reports come from different years and levels, including SDE-2. Each round eliminates.",
    sources: [
      { title: "Blind: Flipkart recruitment process SDE-1", url: "https://www.teamblind.com/post/flipkart-recruitment-process-sde-1-ug1zukcv" },
      { title: "LeetCode Discuss: Flipkart SDE-1 interview experience", url: "https://leetcode.com/discuss/post/7691468/flipkart-interview-experience-for-sde-1-bgs2k/" },
    ],
  },
  {
    id: "goldman-sachs",
    roles: "Analyst (engineering)",
    agreement: "mixed",
    rounds: [
      { name: "Online assessment on HackerRank", detail: "Aptitude multiple-choice questions (one guide: 66 questions in 90 minutes with negative marking); off-campus drives add two or three coding problems.", areas: ["aptitude", "reasoning", "dsa"] },
      { name: "Technical interviews", detail: "Two rounds, often on CoderPad: data structures and algorithms, plus your projects.", areas: ["dsa", "core"] },
      { name: "HR / final round", detail: "Fit and motivation. Third-party guides call the combined final stage a Superday; Goldman does not use that name publicly.", areas: ["behavioural"] },
    ],
    watch: "Goldman's own page does not give question counts, timings or cut-offs. Campus drives can skip the coding test. Expect heavy competition: one campus saw about 800 test-takers and 14 interviews.",
    sources: [
      { title: "Goldman Sachs: A guide to HackerRank", url: "https://www.goldmansachs.com/careers/blog/guide-to-hackerrank", official: true },
      { title: "PlacementPreparation: Goldman Sachs recruitment process", url: "https://www.placementpreparation.io/goldman-sachs/recruitment-process/" },
      { title: "Unstop: Goldman Sachs recruitment process", url: "https://unstop.com/blog/goldman-sachs-recruitment-process/amp" },
    ],
  },
  {
    id: "zoho",
    roles: "Software Developer / Member Technical Staff",
    agreement: "mixed",
    rounds: [
      { name: "Aptitude", detail: "Quantitative aptitude and logical reasoning, reported as 25 questions in 90 minutes with no negative marking.", areas: ["aptitude", "reasoning"] },
      { name: "Programming rounds", detail: "Data structures, algorithms, recursion, OOP and debugging, written on a lab computer; one report mentions building a small application.", areas: ["dsa", "programming", "design"] },
      { name: "Technical interview", detail: "Problem solving and core concepts on your own code.", areas: ["core", "dsa"] },
      { name: "HR interview", detail: "Final round.", areas: ["behavioural"] },
    ],
    watch: "Zoho does not publish its rounds. Sources report four to seven rounds depending on the year.",
    sources: [
      { title: "PrepInsta: Zoho recruitment process 2026", url: "https://prepinsta.com/zoho/recruitment-process/" },
      { title: "FACE Prep: Zoho test pattern", url: "https://www.faceprep.in/article/zoho-test-pattern-in-detail/" },
      { title: "Unstop: Zoho recruitment process", url: "https://unstop.com/blog/zoho-recruitment-process/amp" },
    ],
  },
];

export const patternFor = (id: string) => HIRING_PATTERNS.find((p) => p.id === id);
