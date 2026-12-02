"""Labelled resumes for measuring the analyzer. Each has hand-written ground truth, so extraction can be scored
(precision and recall) and the score can be checked to move the right way when a resume gets better or worse.
The resumes are invented; no real person's details are used."""

R1_STANDARD = """Aarav Mehta
Hyderabad | aarav.mehta@example.com | +91 98765 43210 | linkedin.com/in/aaravmehta | github.com/aaravmehta

Education
B.Tech in Computer Science, JNTU Hyderabad
2021 - 2025
CGPA: 8.4/10

Projects
Library Management System | Java, Spring Boot, MySQL
- Built REST APIs for book search and issue tracking used by 300 students
- Designed a normalised MySQL schema with 6 tables and indexed the search columns, cutting query time by 40%
Chat Application | Node.js, Express, MongoDB
- Implemented real-time messaging with WebSockets for 50 concurrent users
- Deployed on AWS EC2 with Docker
Expense Tracker | React, Redux
- Created a dashboard with charts and filters; wrote 25 unit tests with Jest

Skills
Languages: Java, Python, JavaScript, SQL
Frameworks: Spring Boot, React, Express
Tools: Git, Docker, Linux

Certifications
Oracle Certified Java SE Programmer
AWS Cloud Practitioner
"""
R1 = dict(
    name="standard fresher", text=R1_STANDARD, role="backend_engineer",
    truth=dict(email="aarav.mehta@example.com", phone=True, education=1, experience=0, projects=3, certifications=2,
               present={"Java", "Python", "SQL", "Spring Boot", "MySQL", "Docker", "Git", "Linux", "AWS", "MongoDB", "React"}),
)

R2_INTERN = """PRIYA NAIR
Bengaluru, Karnataka
priya.nair@example.com | 91-90000-11122

PROFESSIONAL EXPERIENCE
Software Engineering Intern - Acme Payments, Bengaluru
Jun 2024 - Aug 2024
• Developed 4 Django REST endpoints for refund processing, handling 1,200 requests per day
• Reduced average API latency from 420 ms to 260 ms by adding Redis caching
• Wrote pytest suites reaching 85% coverage and automated the checks in GitHub Actions

Web Development Intern - Bright Labs
Jan 2024 - Mar 2024
• Built a responsive admin panel using React and Tailwind CSS
• Collaborated with 3 designers to ship 12 screens

PROJECTS
Resume Ranker | Python, scikit-learn, FastAPI
• Trained a TF-IDF model on 5,000 resumes, reaching 91% accuracy
• Exposed predictions through a FastAPI service

EDUCATION
B.E. Information Technology, Anna University, 2020 - 2024, CGPA 8.9

TECHNICAL SKILLS
Python, Django, FastAPI, PostgreSQL, Redis, React, Tailwind CSS, Git, Docker, Linux
"""
R2 = dict(
    name="intern with metrics", text=R2_INTERN, role="backend_engineer",
    truth=dict(email="priya.nair@example.com", phone=True, education=1, experience=2, projects=1, certifications=0,
               present={"Python", "Django", "FastAPI", "PostgreSQL", "Redis", "React", "Tailwind", "Git", "Docker", "Linux"}),
)

R3_FRONTEND = """RAHUL VERMA
Pune - rahul.verma@example.com - 9876501234 - github.com/rahulv

SUMMARY
Final-year student who builds fast, accessible interfaces.

EDUCATION
Savitribai Phule Pune University - B.Tech Computer Engineering (2021 - 2025), 78%

EXPERIENCE
Frontend Developer Intern, Pixel Studio (Jun 2024 - Present)
- Rebuilt the checkout flow in React and TypeScript, raising conversion by 12%
- Improved Lighthouse accessibility score from 71 to 96
- Wrote reusable components used on 9 pages

PROJECTS
Portfolio Site: Next.js, Tailwind CSS
- Achieved a 98 Lighthouse performance score
Weather App: JavaScript, HTML, CSS
- Fetched live data from a public REST API and cached responses

SKILLS
JavaScript, TypeScript, React, Next.js, HTML, CSS, Tailwind CSS, Redux, Git
"""
R3 = dict(
    name="frontend with caps headings", text=R3_FRONTEND, role="frontend_engineer",
    truth=dict(email="rahul.verma@example.com", phone=True, education=1, experience=1, projects=2, certifications=0,
               present={"JavaScript", "TypeScript", "React", "Next.js", "HTML", "CSS", "Tailwind", "Redux", "Git", "REST APIs"}),
)

R4_STUFFED = """Sneha Kapoor
Chennai | sneha.k@example.com | 9123456780

Skills
Java, Python, C++, JavaScript, TypeScript, React, Angular, Vue, Node.js, Spring Boot, Django, Flask, SQL, MongoDB, Redis, Kafka,
Docker, Kubernetes, AWS, Azure, GCP, Git, Linux, Machine learning, Deep learning, TensorFlow, PyTorch

Education
B.Tech Computer Science, Anna University, 2021 - 2025

Projects
Student Portal
- Made a portal for students
"""
R4 = dict(
    name="keyword stuffed, no evidence", text=R4_STUFFED, role="backend_engineer",
    truth=dict(email="sneha.k@example.com", phone=True, education=1, experience=0, projects=1, certifications=0,
               present={"Java", "Python", "Spring Boot", "SQL", "Docker", "Git", "Linux", "Redis", "Kafka"}),
)

R5_NO_SECTIONS = """Karan Singh is a student who has worked on some projects. He knows Python and a bit of Java and likes to learn new things.
He did an internship where he helped the team. He is looking for a job in software. Phone 9988776655 email karan@example.com
"""
R5 = dict(
    name="paragraph, no sections", text=R5_NO_SECTIONS, role="software_developer",
    truth=dict(email="karan@example.com", phone=True, education=0, experience=0, projects=0, certifications=0, present={"Python", "Java"}),
)

# a two-column layout read left to right across the page: headings and entries from both columns interleave
R6_COLUMNS = """Meera Iyer
meera.iyer@example.com +91 99887 76655
EXPERIENCE SKILLS
Data Engineer Intern, DataWorks Python
Jul 2024 - Dec 2024 SQL
- Built ETL pipelines in Airflow moving 2M rows a day Spark
- Cut load time by 35% with partitioned Spark jobs AWS
EDUCATION CERTIFICATIONS
B.Tech Computer Science, VIT Vellore 2021 - 2025 Google Data Analytics
PROJECTS TOOLS
Sales Dashboard | Python, Pandas, Power BI Git
- Visualised 3 years of sales for 5 regions Docker
"""
R6 = dict(
    name="two columns interleaved", text=R6_COLUMNS, role="data_engineer",
    truth=dict(email="meera.iyer@example.com", phone=True, education=1, experience=1, projects=1, certifications=1,
               present={"Python", "SQL", "Airflow", "Spark", "AWS", "Git", "Docker", "Pandas", "Power BI", "ETL"}),
    columns=True,
)

R7_DATES = """Vikram Shah
Mumbai
vikram.shah@example.com
+91 98200 11223

Work Experience
Data Analyst Trainee at FinEdge Analytics
06/2024 - 09/2024
- Wrote SQL queries over 4 tables to reconcile 15,000 transactions
- Built Power BI dashboards used by the finance team

Education
Mumbai University
Bachelor of Engineering, Computer Engineering
2020 – 2024 | 7.9 CGPA

Skills
SQL, Python, Pandas, Excel, Power BI, Tableau
"""
R7 = dict(
    name="numeric dates, trainee at company", text=R7_DATES, role="data_engineer",
    truth=dict(email="vikram.shah@example.com", phone=True, education=1, experience=1, projects=0, certifications=0,
               present={"SQL", "Python", "Pandas", "Excel", "Power BI", "Tableau"}),
)

R8_NO_CONTACT = """Projects
Todo App - Built a todo app with React and local storage
Education
B.Tech, 2025
Skills
React, JavaScript
"""
R8 = dict(
    name="no contact, thin", text=R8_NO_CONTACT, role="frontend_engineer",
    truth=dict(email=None, phone=False, education=1, experience=0, projects=1, certifications=0, present={"React", "JavaScript"}),
)

FIXTURES = [R1, R2, R3, R4, R5, R6, R7, R8]
