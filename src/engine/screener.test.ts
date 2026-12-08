import { describe, expect, it } from 'vitest';
import { JOB_PRESETS, SAMPLE_RESUMES } from '../data/presets';
import { parseResumeText } from './resumeParser';
import { screenResumeLocally } from './localScreener';

describe('Resume Parser & Local AI Screener', () => {
  it('extracts structured metadata from a candidate resume', () => {
    const sample = SAMPLE_RESUMES[0]; // Maya Lin
    const parsed = parseResumeText(sample.rawText, {
      fileName: sample.fileName,
      fileType: 'sample',
    });

    expect(parsed.candidateName).toBe('Maya Lin');
    expect(parsed.email).toBe('maya.lin@example.dev');
    expect(parsed.totalYearsExperience).toBeGreaterThanOrEqual(7);
    expect(parsed.educationLevel).toBe('bachelor');
    expect(parsed.detectedSkills).toContain('TypeScript');
    expect(parsed.detectedSkills).toContain('LLMs');
    expect(parsed.detectedSkills).toContain('RAG');
  });

  it('ranks a strong full-stack AI candidate higher than an entry-level data analyst', () => {
    const job = JOB_PRESETS[0]; // Senior Full-Stack AI Engineer
    const strongResume = parseResumeText(SAMPLE_RESUMES[0].rawText, {
      fileName: SAMPLE_RESUMES[0].fileName,
    });
    const weakFitResume = parseResumeText(SAMPLE_RESUMES[4].rawText, {
      fileName: SAMPLE_RESUMES[4].fileName,
    });

    const strongResult = screenResumeLocally(strongResume, job);
    const weakResult = screenResumeLocally(weakFitResume, job);

    expect(strongResult.overallScore).toBeGreaterThan(80);
    expect(strongResult.recommendation).toBe('Strong Hire');
    expect(strongResult.matchedRequiredSkills).toContain('TypeScript');
    expect(strongResult.matchedRequiredSkills).toContain('RAG');

    expect(weakResult.overallScore).toBeLessThan(strongResult.overallScore - 25);
    expect(weakResult.missingRequiredSkills).toContain('React');
    expect(weakResult.interviewQuestions.length).toBeGreaterThanOrEqual(2);
  });
});
