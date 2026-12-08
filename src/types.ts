export type EducationRequirement = 'none' | 'associate' | 'bachelor' | 'master' | 'phd';

export interface ScoringWeights {
  skills: number;
  experience: number;
  semanticFit: number;
  impact: number;
  education: number;
}

export interface JobProfile {
  id: string;
  title: string;
  department: string;
  location: string;
  requiredYears: number;
  educationRequirement: EducationRequirement;
  requiredSkills: string[];
  niceToHaveSkills: string[];
  description: string;
  weights: ScoringWeights;
  customInstructions: string;
}

export type AIProviderMode = 'local' | 'gemini' | 'openai';

export interface AIConfig {
  mode: AIProviderMode;
  apiKey: string;
  model: string;
  baseUrl: string;
}

export interface ParsedResume {
  id: string;
  fileName: string;
  fileSize: number;
  fileType: 'pdf' | 'docx' | 'txt' | 'md' | 'sample';
  rawText: string;
  extractedAt: string;
  candidateName: string;
  email: string;
  phone: string;
  location: string;
  links: string[];
  currentRole: string;
  totalYearsExperience: number;
  educationLevel: EducationRequirement;
  degrees: string[];
  detectedSkills: string[];
  wordCount: number;
}

export type RecommendationTier = 'Strong Hire' | 'Shortlist' | 'Review' | 'Hold';

export interface InterviewQuestion {
  question: string;
  focus: string;
  rationale: string;
}

export interface EvidenceSnippet {
  label: string;
  excerpt: string;
}

export interface ScoreBreakdown {
  skills: number;
  experience: number;
  semanticFit: number;
  impact: number;
  education: number;
}

export interface ScreeningResult {
  overallScore: number;
  recommendation: RecommendationTier;
  confidence: number;
  engineUsed: string;
  breakdown: ScoreBreakdown;
  matchedRequiredSkills: string[];
  missingRequiredSkills: string[];
  matchedNiceSkills: string[];
  bonusSkills: string[];
  strengths: string[];
  concerns: string[];
  executiveSummary: string;
  interviewQuestions: InterviewQuestion[];
  evidenceSnippets: EvidenceSnippet[];
}

export type PipelineStatus = 'new' | 'shortlisted' | 'interviewing' | 'rejected';

export interface CandidateRecord {
  resume: ParsedResume;
  screening?: ScreeningResult;
  status: PipelineStatus;
  notes: string;
  screenedAt?: string;
}
