export interface SkillEntry {
  canonical: string;
  aliases: string[];
  category: 'frontend' | 'backend' | 'ai' | 'cloud' | 'data' | 'design' | 'product' | 'general';
}

export const SKILL_TAXONOMY: SkillEntry[] = [
  { canonical: 'TypeScript', aliases: ['typescript', 'ts'], category: 'frontend' },
  { canonical: 'JavaScript', aliases: ['javascript', 'js', 'es6', 'ecmascript'], category: 'frontend' },
  { canonical: 'React', aliases: ['react', 'reactjs', 'react.js'], category: 'frontend' },
  { canonical: 'Next.js', aliases: ['next.js', 'nextjs', 'next js'], category: 'frontend' },
  { canonical: 'Vue.js', aliases: ['vue', 'vuejs', 'vue.js'], category: 'frontend' },
  { canonical: 'Angular', aliases: ['angular', 'angularjs'], category: 'frontend' },
  { canonical: 'Tailwind CSS', aliases: ['tailwind', 'tailwindcss', 'tailwind css'], category: 'frontend' },
  { canonical: 'HTML/CSS', aliases: ['html', 'css', 'html5', 'css3', 'scss', 'sass'], category: 'frontend' },
  { canonical: 'GraphQL', aliases: ['graphql', 'apollo', 'gql'], category: 'backend' },
  { canonical: 'Node.js', aliases: ['node.js', 'nodejs', 'node js', 'express', 'nestjs'], category: 'backend' },
  { canonical: 'Python', aliases: ['python', 'py', 'fastapi', 'django', 'flask'], category: 'backend' },
  { canonical: 'Go', aliases: ['golang', 'go'], category: 'backend' },
  { canonical: 'Java', aliases: ['java', 'spring boot', 'spring'], category: 'backend' },
  { canonical: 'Rust', aliases: ['rust', 'tokio'], category: 'backend' },
  { canonical: 'C# / .NET', aliases: ['c#', '.net', 'dotnet', 'asp.net'], category: 'backend' },
  { canonical: 'REST APIs', aliases: ['rest', 'rest api', 'restful', 'openapi', 'swagger'], category: 'backend' },
  { canonical: 'PostgreSQL', aliases: ['postgresql', 'postgres', 'psql'], category: 'data' },
  { canonical: 'MongoDB', aliases: ['mongodb', 'mongo'], category: 'data' },
  { canonical: 'Redis', aliases: ['redis', 'elasticache'], category: 'data' },
  { canonical: 'SQL', aliases: ['sql', 'mysql', 'sqlite', 'tsql'], category: 'data' },
  { canonical: 'Snowflake', aliases: ['snowflake'], category: 'data' },
  { canonical: 'Apache Spark', aliases: ['spark', 'pyspark', 'apache spark'], category: 'data' },
  { canonical: 'Kafka', aliases: ['kafka', 'apache kafka', 'event streaming'], category: 'data' },
  { canonical: 'LLMs', aliases: ['llm', 'llms', 'large language models', 'gpt', 'gemini', 'claude', 'openai'], category: 'ai' },
  { canonical: 'RAG', aliases: ['rag', 'retrieval augmented generation', 'vector database', 'pinecone', 'pgvector', 'qdrant'], category: 'ai' },
  { canonical: 'PyTorch', aliases: ['pytorch', 'torch'], category: 'ai' },
  { canonical: 'TensorFlow', aliases: ['tensorflow', 'keras'], category: 'ai' },
  { canonical: 'Machine Learning', aliases: ['machine learning', 'ml', 'scikit-learn', 'xgboost', 'nlp'], category: 'ai' },
  { canonical: 'Prompt Engineering', aliases: ['prompt engineering', 'agentic', 'ai agents', 'langchain', 'langgraph'], category: 'ai' },
  { canonical: 'AWS', aliases: ['aws', 'amazon web services', 'ec2', 's3', 'lambda', 'ecs', 'eks'], category: 'cloud' },
  { canonical: 'Google Cloud', aliases: ['gcp', 'google cloud', 'cloud run', 'bigquery', 'vertex ai'], category: 'cloud' },
  { canonical: 'Azure', aliases: ['azure', 'microsoft azure'], category: 'cloud' },
  { canonical: 'Docker', aliases: ['docker', 'containers', 'containerization'], category: 'cloud' },
  { canonical: 'Kubernetes', aliases: ['kubernetes', 'k8s', 'helm'], category: 'cloud' },
  { canonical: 'Terraform', aliases: ['terraform', 'iac', 'infrastructure as code'], category: 'cloud' },
  { canonical: 'CI/CD', aliases: ['ci/cd', 'github actions', 'gitlab ci', 'jenkins', 'circleci'], category: 'cloud' },
  { canonical: 'Figma', aliases: ['figma', 'figjam'], category: 'design' },
  { canonical: 'Design Systems', aliases: ['design systems', 'component library', 'storybook', 'tokens'], category: 'design' },
  { canonical: 'UX Research', aliases: ['ux research', 'usability testing', 'user interviews', 'wireframing'], category: 'design' },
  { canonical: 'Accessibility', aliases: ['accessibility', 'a11y', 'wcag'], category: 'design' },
  { canonical: 'Agile / Scrum', aliases: ['agile', 'scrum', 'kanban', 'jira'], category: 'product' },
  { canonical: 'System Design', aliases: ['system design', 'distributed systems', 'microservices', 'architecture'], category: 'general' },
  { canonical: 'Testing / QA', aliases: ['jest', 'vitest', 'playwright', 'cypress', 'pytest', 'unit testing'], category: 'general' },
];

const ALIAS_TO_CANONICAL = new Map<string, string>();
for (const entry of SKILL_TAXONOMY) {
  ALIAS_TO_CANONICAL.set(entry.canonical.toLowerCase(), entry.canonical);
  for (const alias of entry.aliases) {
    ALIAS_TO_CANONICAL.set(alias.toLowerCase(), entry.canonical);
  }
}

export function normalizeSkillName(skill: string): string {
  const cleaned = skill.trim();
  const mapped = ALIAS_TO_CANONICAL.get(cleaned.toLowerCase());
  return mapped ?? cleaned;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function textContainsSkill(text: string, skill: string): boolean {
  const lower = text.toLowerCase();
  const canonical = normalizeSkillName(skill);
  const entry = SKILL_TAXONOMY.find((s) => s.canonical.toLowerCase() === canonical.toLowerCase());
  const variants = entry
    ? [entry.canonical, ...entry.aliases]
    : [skill.trim()];

  for (const variant of variants) {
    const v = variant.toLowerCase();
    // Avoid false positives for ultra-short tokens like "go" or "ts" without word boundaries
    if (v === 'go') {
      if (/\bgolang\b/i.test(text) || /\bgo\s*(?:1\.\d|services?|backend|microservices?|developer|engineer)\b/i.test(text) || /(?:^|[\s,|/•])go(?:$|[\s,|/•])/im.test(text)) {
        return true;
      }
      continue;
    }
    const pattern = new RegExp(`(?:^|[^a-z0-9+#.])${escapeRegex(v)}(?:$|[^a-z0-9+#.])`, 'i');
    if (pattern.test(lower)) {
      return true;
    }
  }
  return false;
}

export function detectAllSkills(text: string, extraSkills: string[] = []): string[] {
  const found = new Set<string>();
  for (const entry of SKILL_TAXONOMY) {
    if (textContainsSkill(text, entry.canonical)) {
      found.add(entry.canonical);
    }
  }
  for (const extra of extraSkills) {
    const trimmed = extra.trim();
    if (trimmed && textContainsSkill(text, trimmed)) {
      found.add(normalizeSkillName(trimmed));
    }
  }
  return Array.from(found);
}
