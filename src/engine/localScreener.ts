import {
  EvidenceSnippet,
  InterviewQuestion,
  JobProfile,
  ParsedResume,
  RecommendationTier,
  ScreeningResult,
} from '../types';
import { compareEducation } from './resumeParser';
import { detectAllSkills, normalizeSkillName, textContainsSkill } from './skillTaxonomy';

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'are', 'was', 'were', 'will', 'have', 'has',
  'been', 'our', 'you', 'your', 'their', 'they', 'into', 'across', 'using', 'over', 'who', 'can',
  'about', 'more', 'than', 'also', 'well', 'work', 'working', 'team', 'experience', 'role', 'years',
  'ideal', 'candidates', 'build', 'building', 'hiring', 'including', 'such', 'other', 'all', 'any',
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, ' ')
    .split(/\s+/)
    .map((t) => t.replace(/^[.-]+|[.-]+$/g, ''))
    .filter((t) => t.length >= 3 && !STOP_WORDS.has(t));
}

function computeSemanticFitScore(resumeText: string, job: JobProfile): number {
  const jobText = `${job.title} ${job.description} ${job.customInstructions}`;
  const jobTokens = tokenize(jobText);
  if (jobTokens.length === 0) return 75;

  const uniqueJobTokens = Array.from(new Set(jobTokens));
  const resumeTokenFreq = new Map<string, number>();
  for (const token of tokenize(resumeText)) {
    resumeTokenFreq.set(token, (resumeTokenFreq.get(token) ?? 0) + 1);
  }

  let weightedHits = 0;
  for (const token of uniqueJobTokens) {
    const tf = resumeTokenFreq.get(token) ?? 0;
    if (tf > 0) {
      // BM25-inspired saturation curve: repeated mention helps up to a cap
      weightedHits += (tf * 2.2) / (tf + 1.2);
    }
  }

  const coverageRatio = weightedHits / Math.max(8, uniqueJobTokens.length * 0.55);
  return Math.max(15, Math.min(100, Math.round(coverageRatio * 100)));
}

function computeImpactScore(resumeText: string): { score: number; metricCount: number; leadershipHits: number } {
  const metricMatches =
    resumeText.match(
      /(?:\$\d[\d,.]*[kmb]?|\d+(?:\.\d+)?%|\d+[x×]\b|\b\d{2,}[kmb]\+?\s*(?:users|requests|events|rows|records|daily|monthly|queries|tb|gb))/gi,
    ) ?? [];
  const leadershipMatches =
    resumeText.match(
      /\b(architected|led|mentored|scaled|launched|spearheaded|owned|published|optimized|reduced|improved|automated|designed)\b/gi,
    ) ?? [];

  const metricScore = Math.min(60, metricMatches.length * 14);
  const verbScore = Math.min(40, new Set(leadershipMatches.map((v) => v.toLowerCase())).size * 6);
  const total = Math.max(25, Math.min(100, metricScore + verbScore));

  return {
    score: total,
    metricCount: metricMatches.length,
    leadershipHits: new Set(leadershipMatches.map((v) => v.toLowerCase())).size,
  };
}

function computeExperienceScore(years: number, requiredYears: number): number {
  if (requiredYears <= 0) return 90;
  if (years >= requiredYears + 2) return 100;
  if (years >= requiredYears) return 92;
  if (years >= requiredYears * 0.75) return 76;
  if (years >= requiredYears * 0.5) return 56;
  return Math.max(20, Math.round((years / requiredYears) * 65));
}

function computeEducationScore(candidateEdu: ParsedResume['educationLevel'], requiredEdu: JobProfile['educationRequirement']): number {
  if (requiredEdu === 'none') return 90;
  const diff = compareEducation(candidateEdu, requiredEdu);
  if (diff >= 1) return 100;
  if (diff === 0) return 92;
  if (diff === -1) return 68;
  return 45;
}

function extractEvidenceSnippets(resumeText: string, matchedSkills: string[]): EvidenceSnippet[] {
  const lines = resumeText
    .split(/\r?\n/)
    .map((l) => l.replace(/^[-•*]\s*/, '').trim())
    .filter((l) => l.length >= 30 && l.length <= 260);

  const snippets: EvidenceSnippet[] = [];
  const used = new Set<string>();

  for (const line of lines) {
    const hasMetric = /(?:\d+%|\$\d|\d+[x×]|\d+[kmb]\+?)/i.test(line);
    const hitSkill = matchedSkills.find((s) => textContainsSkill(line, s));
    if (hasMetric && hitSkill && !used.has(line)) {
      snippets.push({ label: `Quantified ${hitSkill} Impact`, excerpt: line });
      used.add(line);
    }
    if (snippets.length >= 2) break;
  }

  for (const line of lines) {
    if (snippets.length >= 4) break;
    const hitSkill = matchedSkills.find((s) => textContainsSkill(line, s));
    if (hitSkill && !used.has(line)) {
      snippets.push({ label: `${hitSkill} Evidence`, excerpt: line });
      used.add(line);
    }
  }

  return snippets;
}

function deriveRecommendation(score: number): RecommendationTier {
  if (score >= 82) return 'Strong Hire';
  if (score >= 68) return 'Shortlist';
  if (score >= 52) return 'Review';
  return 'Hold';
}

function buildInterviewQuestions(
  job: JobProfile,
  missingRequired: string[],
  matchedRequired: string[],
  resume: ParsedResume,
): InterviewQuestion[] {
  const questions: InterviewQuestion[] = [];

  if (matchedRequired.length > 0) {
    const topTwo = matchedRequired.slice(0, 2).join(' and ');
    questions.push({
      question: `Walk through a production system you built using ${topTwo}. What architectural trade-offs did you make under scale or latency constraints?`,
      focus: `Deep-dive: ${topTwo}`,
      rationale: `Validates hands-on depth behind claimed ${topTwo} proficiency for ${job.title}.`,
    });
  }

  if (missingRequired.length > 0) {
    const gap = missingRequired.slice(0, 2).join(' / ');
    questions.push({
      question: `Your resume did not highlight direct experience with ${gap}. How would you ramp up on ${gap} within your first 30 days in this role?`,
      focus: `Gap Probe: ${gap}`,
      rationale: `Addresses missing required skill(s) (${gap}) relative to job requirements.`,
    });
  } else {
    questions.push({
      question: `How do you evaluate quality, observability, and regression safety when shipping fast-moving ${job.title} features?`,
      focus: 'Engineering Rigor',
      rationale: 'Candidate meets all required skills; probes production ownership and reliability habits.',
    });
  }

  questions.push({
    question: `With ~${resume.totalYearsExperience} years of experience (${resume.currentRole}), tell us about a measurable outcome you owned end-to-end and what you would redesign today.`,
    focus: 'Impact & Ownership',
    rationale: 'Calibrates seniority, autonomy, and real-world metric ownership.',
  });

  return questions;
}

export function screenResumeLocally(resume: ParsedResume, job: JobProfile): ScreeningResult {
  const reqSkills = Array.from(new Set(job.requiredSkills.map(normalizeSkillName).filter(Boolean)));
  const niceSkills = Array.from(new Set(job.niceToHaveSkills.map(normalizeSkillName).filter(Boolean)));

  const matchedRequiredSkills = reqSkills.filter((s) => textContainsSkill(resume.rawText, s));
  const missingRequiredSkills = reqSkills.filter((s) => !textContainsSkill(resume.rawText, s));
  const matchedNiceSkills = niceSkills.filter((s) => textContainsSkill(resume.rawText, s));

  const allKnownSkills = detectAllSkills(resume.rawText, [...reqSkills, ...niceSkills]);
  const reqAndNiceLower = new Set([...reqSkills, ...niceSkills].map((s) => s.toLowerCase()));
  const bonusSkills = allKnownSkills.filter((s) => !reqAndNiceLower.has(s.toLowerCase())).slice(0, 8);

  const reqCoverage = reqSkills.length > 0 ? matchedRequiredSkills.length / reqSkills.length : 1;
  const niceCoverage = niceSkills.length > 0 ? matchedNiceSkills.length / niceSkills.length : 0.5;
  const skillsScore = Math.round(reqCoverage * 82 + niceCoverage * 18);

  const experienceScore = computeExperienceScore(resume.totalYearsExperience, job.requiredYears);
  const semanticFitScore = computeSemanticFitScore(resume.rawText, job);
  const impactAnalysis = computeImpactScore(resume.rawText);
  const educationScore = computeEducationScore(resume.educationLevel, job.educationRequirement);

  const totalWeight =
    job.weights.skills +
    job.weights.experience +
    job.weights.semanticFit +
    job.weights.impact +
    job.weights.education;

  const safeWeight = totalWeight > 0 ? totalWeight : 100;
  const overallScore = Math.round(
    (skillsScore * job.weights.skills +
      experienceScore * job.weights.experience +
      semanticFitScore * job.weights.semanticFit +
      impactAnalysis.score * job.weights.impact +
      educationScore * job.weights.education) /
      safeWeight,
  );

  const recommendation = deriveRecommendation(overallScore);

  const strengths: string[] = [];
  if (reqSkills.length > 0) {
    strengths.push(
      `Matches ${matchedRequiredSkills.length}/${reqSkills.length} required skills${
        matchedRequiredSkills.length > 0 ? ` (${matchedRequiredSkills.slice(0, 5).join(', ')})` : ''
      }.`,
    );
  }
  if (resume.totalYearsExperience >= job.requiredYears) {
    strengths.push(
      `Exceeds/meets experience bar with ~${resume.totalYearsExperience} years (target: ${job.requiredYears}+ years).`,
    );
  }
  if (impactAnalysis.metricCount >= 2) {
    strengths.push(
      `Strong quantified impact with ${impactAnalysis.metricCount} measurable metrics and ${impactAnalysis.leadershipHits} ownership indicators.`,
    );
  }
  if (matchedNiceSkills.length > 0) {
    strengths.push(`Adds preferred capabilities: ${matchedNiceSkills.slice(0, 4).join(', ')}.`);
  }

  const concerns: string[] = [];
  if (missingRequiredSkills.length > 0) {
    concerns.push(`Missing required skill signals: ${missingRequiredSkills.join(', ')}.`);
  }
  if (resume.totalYearsExperience < job.requiredYears) {
    concerns.push(
      `Detected ~${resume.totalYearsExperience} years of experience vs. ${job.requiredYears}+ years requested.`,
    );
  }
  if (compareEducation(resume.educationLevel, job.educationRequirement) < 0) {
    concerns.push(
      `Education level (${resume.educationLevel}) is below requested (${job.educationRequirement}).`,
    );
  }
  if (impactAnalysis.metricCount === 0) {
    concerns.push('Few quantified outcomes (%, $, scale) found; probe concrete impact in screening call.');
  }

  const executiveSummary = `${resume.candidateName} (${resume.currentRole}, ~${resume.totalYearsExperience} yrs exp) scores ${overallScore}/100 (${recommendation}) for ${job.title}. ${
    matchedRequiredSkills.length > 0
      ? `Demonstrates ${matchedRequiredSkills.slice(0, 4).join(', ')}`
      : 'Limited overlap with required stack'
  }${
    missingRequiredSkills.length > 0
      ? `, with gaps in ${missingRequiredSkills.slice(0, 3).join(', ')}.`
      : ' with full core stack coverage.'
  }`;

  const confidence = Math.min(
    96,
    Math.max(62, Math.round(68 + Math.min(20, resume.wordCount / 25) + (matchedRequiredSkills.length > 0 ? 8 : 0))),
  );

  return {
    overallScore,
    recommendation,
    confidence,
    engineUsed: 'Local NLP + ATS Engine',
    breakdown: {
      skills: skillsScore,
      experience: experienceScore,
      semanticFit: semanticFitScore,
      impact: impactAnalysis.score,
      education: educationScore,
    },
    matchedRequiredSkills,
    missingRequiredSkills,
    matchedNiceSkills,
    bonusSkills,
    strengths: strengths.slice(0, 4),
    concerns: concerns.length > 0 ? concerns.slice(0, 4) : ['No major red flags detected against core rubric.'],
    executiveSummary,
    interviewQuestions: buildInterviewQuestions(job, missingRequiredSkills, matchedRequiredSkills, resume),
    evidenceSnippets: extractEvidenceSnippets(resume.rawText, [...matchedRequiredSkills, ...matchedNiceSkills]),
  };
}
