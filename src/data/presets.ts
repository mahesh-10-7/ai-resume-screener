import { JobProfile, ParsedResume } from '../types';

export const JOB_PRESETS: JobProfile[] = [
  {
    id: 'senior-fullstack-ai',
    title: 'Senior Full-Stack AI Engineer',
    department: 'Product Engineering',
    location: 'Remote / Hybrid (San Francisco)',
    requiredYears: 5,
    educationRequirement: 'bachelor',
    requiredSkills: ['TypeScript', 'React', 'Node.js', 'Python', 'LLMs', 'RAG', 'PostgreSQL', 'AWS'],
    niceToHaveSkills: ['Next.js', 'Docker', 'Kubernetes', 'System Design', 'Testing / QA'],
    description:
      'We are hiring a Senior Full-Stack AI Engineer to architect and ship customer-facing AI workflows, RAG pipelines, and responsive web applications. You will own features end-to-end across TypeScript/React frontends, Node.js/Python microservices, vector retrieval over PostgreSQL/pgvector, and cloud deployment on AWS. Ideal candidates have scaled production LLM features with measurable latency, accuracy, and user adoption impact.',
    weights: {
      skills: 35,
      experience: 25,
      semanticFit: 20,
      impact: 12,
      education: 8,
    },
    customInstructions:
      'Prioritize hands-on production LLM/RAG shipping experience, quantified latency or revenue impact, and full-stack TypeScript + Python depth.',
  },
  {
    id: 'ml-platform-engineer',
    title: 'Staff ML Platform Engineer',
    department: 'AI Infrastructure',
    location: 'New York, NY / Remote',
    requiredYears: 6,
    educationRequirement: 'master',
    requiredSkills: ['Python', 'PyTorch', 'Kubernetes', 'Docker', 'AWS', 'LLMs', 'CI/CD', 'System Design'],
    niceToHaveSkills: ['Go', 'Terraform', 'Kafka', 'Google Cloud', 'Rust'],
    description:
      'Lead the core machine learning training and low-latency inference platform serving 50M+ daily predictions. You will build distributed PyTorch pipelines, GPU autoscaling on Kubernetes, model evaluation harnesses, and automated deployment tooling.',
    weights: {
      skills: 35,
      experience: 25,
      semanticFit: 20,
      impact: 12,
      education: 8,
    },
    customInstructions:
      'Look closely for GPU cluster scaling, inference optimization, and distributed systems reliability.',
  },
  {
    id: 'product-designer-systems',
    title: 'Senior Product Designer (Design Systems)',
    department: 'Design',
    location: 'Remote',
    requiredYears: 4,
    educationRequirement: 'bachelor',
    requiredSkills: ['Figma', 'Design Systems', 'Accessibility', 'UX Research', 'HTML/CSS', 'React'],
    niceToHaveSkills: ['TypeScript', 'Tailwind CSS', 'Agile / Scrum'],
    description:
      'Own our multi-product Design System in Figma and collaborate closely with frontend engineers to ship accessible WCAG AA React components, design tokens, and AI-assisted workflow patterns.',
    weights: {
      skills: 38,
      experience: 22,
      semanticFit: 20,
      impact: 12,
      education: 8,
    },
    customInstructions:
      'Value candidates who bridge Figma token architecture with live code prototypes and measurable UX improvements.',
  },
];

export const SAMPLE_RESUMES: Array<{ fileName: string; rawText: string }> = [
  {
    fileName: 'Maya_Lin_Senior_AI_Engineer.txt',
    rawText: `MAYA LIN
San Francisco, CA | maya.lin@example.dev | (415) 555-0192 | github.com/mayalin-ai | linkedin.com/in/mayalin

SUMMARY
Staff-level Full-Stack AI Engineer with 7+ years of experience building high-throughput web applications and production LLM/RAG systems. Passionate about reliable AI UX, low-latency retrieval, and clean TypeScript architectures.

EXPERIENCE
Senior Full-Stack AI Engineer — VectorFlow Inc. (2022 - Present)
- Architected an enterprise RAG knowledge assistant using Python, FastAPI, PostgreSQL (pgvector), TypeScript, and React, serving 140,000+ monthly active users.
- Reduced median LLM response latency by 43% (from 3.2s to 1.8s) via hybrid BM25 + semantic caching and streaming Server-Sent Events on AWS ECS.
- Built automated LLM evaluation pipelines with Vitest and Pytest, cutting hallucination rates by 31% across 12 customer verticals.
- Mentored 5 engineers and led bi-weekly System Design reviews across Node.js and Python microservices.

Full-Stack Software Engineer — CloudScale Labs (2019 - 2022)
- Developed multi-tenant analytics dashboards in React, Next.js, TypeScript, and Tailwind CSS with 99.95% uptime.
- Designed Node.js GraphQL & REST APIs backed by PostgreSQL and Redis, scaling throughput 4x during peak traffic.
- Containerized services with Docker and automated CI/CD releases via GitHub Actions on AWS.

Software Engineer — FinPulse (2017 - 2019)
- Built payment reconciliation workflows in Python and SQL, saving $420,000 annually in manual ops overhead.

EDUCATION
B.S. in Computer Science — University of California, Berkeley (2013 - 2017)

SKILLS
TypeScript, JavaScript, React, Next.js, Node.js, Python, LLMs, RAG, PostgreSQL, AWS, Docker, System Design, CI/CD, Testing / QA, Tailwind CSS`,
  },
  {
    fileName: 'Arjun_Mehta_FullStack_Developer.txt',
    rawText: `ARJUN MEHTA
Austin, TX | arjun.mehta@example.dev | (512) 555-0147 | github.com/arjunmehta

PROFILE
Full-Stack Engineer with 5 years of experience delivering scalable SaaS products in TypeScript, React, Node.js, and AWS. Recently built internal AI copilot integrations using OpenAI and vector search.

WORK HISTORY
Senior Software Engineer — NimbusCRM (2022 - Present)
- Led frontend modernization from legacy Angular to React, TypeScript, and Next.js, improving Lighthouse performance scores from 58 to 96.
- Built Node.js microservices and PostgreSQL schemas handling 2.5M daily webhook events on AWS Lambda and S3.
- Prototyped an internal support ticket summarization tool using OpenAI LLMs and Pinecone RAG, saving support reps 6 hours/week.

Software Engineer — ShipFast Logistics (2020 - 2022)
- Implemented real-time fleet tracking UI in React and REST APIs in Node.js with Redis pub/sub.
- Automated Docker deployments and Jest unit test suites in GitHub Actions CI/CD.

EDUCATION
B.Tech in Information Technology — VIT University (2016 - 2020)

TECHNICAL SKILLS
TypeScript, React, Next.js, Node.js, PostgreSQL, AWS, Docker, Redis, REST APIs, CI/CD, LLMs, RAG, Jest`,
  },
  {
    fileName: 'Elena_Rostova_ML_Researcher.txt',
    rawText: `ELENA ROSTOVA, PhD
Seattle, WA | elena.rostova@example.dev | linkedin.com/in/erostova

RESEARCH & ENGINEERING EXPERIENCE
Applied ML Scientist — DeepSight Bio (2021 - Present)
- Trained multimodal transformer models in PyTorch and Python for protein-ligand binding prediction, improving benchmark AUC by 14%.
- Deployed distributed training jobs on Kubernetes and AWS SageMaker using Docker containers.
- Built internal evaluation notebooks and RAG literature search prototypes with LangChain and vector databases.

Graduate Research Assistant — University of Washington (2017 - 2021)
- Published 6 peer-reviewed papers in NeurIPS and ICML on representation learning and NLP.
- Implemented Python data pipelines with Apache Spark and SQL over 40TB genomic datasets.

EDUCATION
Ph.D. in Machine Learning — University of Washington (2017 - 2021)
B.S. in Applied Mathematics — Georgia Tech (2013 - 2017)

SKILLS
Python, PyTorch, Machine Learning, LLMs, RAG, Kubernetes, Docker, AWS, SQL, Apache Spark`,
  },
  {
    fileName: 'Marcus_Vance_Frontend_Engineer.txt',
    rawText: `MARCUS VANCE
Chicago, IL | marcus.vance@example.dev | (312) 555-0183 | marcusvance.design

EXPERIENCE
Frontend Engineer — PixelCraft Studio (2023 - Present)
- Built responsive marketing and e-commerce storefronts using React, TypeScript, Tailwind CSS, and Figma.
- Maintained accessible component libraries (WCAG AA) and reduced CSS bundle size by 28%.
- Collaborated with backend teams consuming REST and GraphQL APIs.

Junior Web Developer — BrightMedia Agency (2021 - 2023)
- Developed WordPress, HTML5, CSS3, and JavaScript client websites for 18 SMB clients.
- Created interactive animations and improved mobile conversion rates by 19%.

EDUCATION
B.A. in Interactive Media — DePaul University (2017 - 2021)

SKILLS
React, TypeScript, JavaScript, Tailwind CSS, HTML/CSS, Figma, Accessibility, Design Systems, GraphQL`,
  },
  {
    fileName: 'Devon_Brooks_Data_Analyst.txt',
    rawText: `DEVON BROOKS
Denver, CO | devon.brooks@example.dev | (303) 555-0119

SUMMARY
Data Analyst with 2 years of experience turning business telemetry into executive dashboards and SQL reports.

EXPERIENCE
Data Analyst — PeakRetail Group (2024 - Present)
- Wrote complex SQL queries in Snowflake and BigQuery to track weekly cohort retention and campaign ROI.
- Built Python scripts to automate CSV ingestion and clean 500K monthly customer records.
- Partnered with product managers in Jira and Agile sprints to define KPIs.

Business Intelligence Intern — MountainHealth (2023 - 2024)
- Created Tableau dashboards and Excel financial models for clinic staffing.

EDUCATION
Associate Degree in Data Analytics — Front Range Community College (2021 - 2023)

SKILLS
SQL, Snowflake, Python, Google Cloud, Agile / Scrum`,
  },
];

export function createSampleFileInput(): Array<{ fileName: string; rawText: string; existing?: Partial<ParsedResume> }> {
  return SAMPLE_RESUMES;
}
