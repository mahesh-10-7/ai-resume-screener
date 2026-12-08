import { AIConfig, JobProfile, ParsedResume, RecommendationTier, ScreeningResult } from '../types';
import { screenResumeLocally } from './localScreener';

interface RawLLMResponse {
  overallScore?: number;
  recommendation?: RecommendationTier;
  confidence?: number;
  breakdown?: {
    skills?: number;
    experience?: number;
    semanticFit?: number;
    impact?: number;
    education?: number;
  };
  matchedRequiredSkills?: string[];
  missingRequiredSkills?: string[];
  matchedNiceSkills?: string[];
  strengths?: string[];
  concerns?: string[];
  executiveSummary?: string;
  interviewQuestions?: Array<{ question: string; focus: string; rationale: string }>;
}

function buildScreeningPrompt(resume: ParsedResume, job: JobProfile): string {
  return `You are an expert technical recruiter and hiring committee analyst. Evaluate the candidate resume strictly against the job rubric below. Return ONLY valid JSON matching the exact schema.

JOB PROFILE:
- Title: ${job.title}
- Department: ${job.department}
- Required Experience: ${job.requiredYears}+ years
- Minimum Education: ${job.educationRequirement}
- Required Skills: ${job.requiredSkills.join(', ')}
- Nice-to-Have Skills: ${job.niceToHaveSkills.join(', ')}
- Scoring Weights (%): Skills=${job.weights.skills}, Experience=${job.weights.experience}, SemanticFit=${job.weights.semanticFit}, Impact=${job.weights.impact}, Education=${job.weights.education}
- Job Description: ${job.description}
- Recruiter Custom Instructions: ${job.customInstructions || 'None'}

PARSED RESUME METADATA:
- Candidate: ${resume.candidateName}
- Detected Role: ${resume.currentRole}
- Estimated Experience: ${resume.totalYearsExperience} years
- Detected Education: ${resume.educationLevel}

FULL RESUME TEXT:
"""
${resume.rawText.slice(0, 12000)}
"""

REQUIRED JSON SCHEMA:
{
  "overallScore": number (0-100),
  "recommendation": "Strong Hire" | "Shortlist" | "Review" | "Hold",
  "confidence": number (0-100),
  "breakdown": {
    "skills": number (0-100),
    "experience": number (0-100),
    "semanticFit": number (0-100),
    "impact": number (0-100),
    "education": number (0-100)
  },
  "matchedRequiredSkills": string[],
  "missingRequiredSkills": string[],
  "matchedNiceSkills": string[],
  "strengths": string[] (3-4 concise, evidence-backed bullets),
  "concerns": string[] (1-4 concrete gaps or verification areas),
  "executiveSummary": string (2-3 sentence hiring committee summary),
  "interviewQuestions": [
    { "question": string, "focus": string, "rationale": string }
  ] (3 tailored questions)
}`;
}

function clampScore(value: unknown, fallback: number): number {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(100, Math.round(n)));
}

function extractJsonObject(raw: string): RawLLMResponse {
  const cleaned = raw.trim().replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  return JSON.parse(cleaned) as RawLLMResponse;
}

async function callGemini(prompt: string, config: AIConfig): Promise<RawLLMResponse> {
  const model = config.model.trim() || 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(config.apiKey.trim())}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API error (${response.status}): ${errText.slice(0, 220)}`);
  }

  const data = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Gemini returned an empty response.');
  }
  return extractJsonObject(text);
}

async function callOpenAICompatible(prompt: string, config: AIConfig): Promise<RawLLMResponse> {
  const baseUrl = (config.baseUrl.trim() || 'https://api.openai.com/v1').replace(/\/+$/, '');
  const model = config.model.trim() || 'gpt-4o-mini';

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey.trim()}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: 'You are a structured resume evaluation engine. Output valid JSON only.' },
        { role: 'user', content: prompt },
      ],
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`AI API error (${response.status}): ${errText.slice(0, 220)}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const text = data.choices?.[0]?.message?.content;
  if (!text) {
    throw new Error('AI provider returned an empty response.');
  }
  return extractJsonObject(text);
}

function mergeWithBaseline(
  llm: RawLLMResponse,
  baseline: ScreeningResult,
  engineLabel: string,
): ScreeningResult {
  const validRecs: RecommendationTier[] = ['Strong Hire', 'Shortlist', 'Review', 'Hold'];
  const recommendation = validRecs.includes(llm.recommendation as RecommendationTier)
    ? (llm.recommendation as RecommendationTier)
    : baseline.recommendation;

  return {
    overallScore: clampScore(llm.overallScore, baseline.overallScore),
    recommendation,
    confidence: clampScore(llm.confidence, baseline.confidence),
    engineUsed: engineLabel,
    breakdown: {
      skills: clampScore(llm.breakdown?.skills, baseline.breakdown.skills),
      experience: clampScore(llm.breakdown?.experience, baseline.breakdown.experience),
      semanticFit: clampScore(llm.breakdown?.semanticFit, baseline.breakdown.semanticFit),
      impact: clampScore(llm.breakdown?.impact, baseline.breakdown.impact),
      education: clampScore(llm.breakdown?.education, baseline.breakdown.education),
    },
    matchedRequiredSkills:
      Array.isArray(llm.matchedRequiredSkills) && llm.matchedRequiredSkills.length > 0
        ? llm.matchedRequiredSkills
        : baseline.matchedRequiredSkills,
    missingRequiredSkills: Array.isArray(llm.missingRequiredSkills)
      ? llm.missingRequiredSkills
      : baseline.missingRequiredSkills,
    matchedNiceSkills: Array.isArray(llm.matchedNiceSkills)
      ? llm.matchedNiceSkills
      : baseline.matchedNiceSkills,
    bonusSkills: baseline.bonusSkills,
    strengths:
      Array.isArray(llm.strengths) && llm.strengths.length > 0 ? llm.strengths.slice(0, 5) : baseline.strengths,
    concerns:
      Array.isArray(llm.concerns) && llm.concerns.length > 0 ? llm.concerns.slice(0, 5) : baseline.concerns,
    executiveSummary:
      typeof llm.executiveSummary === 'string' && llm.executiveSummary.trim().length > 20
        ? llm.executiveSummary.trim()
        : baseline.executiveSummary,
    interviewQuestions:
      Array.isArray(llm.interviewQuestions) && llm.interviewQuestions.length > 0
        ? llm.interviewQuestions.slice(0, 4)
        : baseline.interviewQuestions,
    evidenceSnippets: baseline.evidenceSnippets,
  };
}

export async function screenResume(
  resume: ParsedResume,
  job: JobProfile,
  aiConfig: AIConfig,
): Promise<{ result: ScreeningResult; warning?: string }> {
  const baseline = screenResumeLocally(resume, job);

  if (aiConfig.mode === 'local' || !aiConfig.apiKey.trim()) {
    return { result: baseline };
  }

  const prompt = buildScreeningPrompt(resume, job);
  try {
    if (aiConfig.mode === 'gemini') {
      const llmJson = await callGemini(prompt, aiConfig);
      return {
        result: mergeWithBaseline(llmJson, baseline, `Gemini (${aiConfig.model || 'gemini-2.5-flash'})`),
      };
    }

    const llmJson = await callOpenAICompatible(prompt, aiConfig);
    return {
      result: mergeWithBaseline(llmJson, baseline, `LLM (${aiConfig.model || 'gpt-4o-mini'})`),
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown LLM error';
    return {
      result: baseline,
      warning: `Fell back to Local NLP + ATS Engine for ${resume.candidateName}: ${message}`,
    };
  }
}
