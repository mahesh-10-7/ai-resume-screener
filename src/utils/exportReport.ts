import { CandidateRecord, JobProfile } from '../types';

function csvEscape(value: string | number): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportCandidatesCsv(candidates: CandidateRecord[], job: JobProfile): void {
  const headers = [
    'Rank',
    'Candidate Name',
    'Current Role',
    'Email',
    'Location',
    'Years Exp',
    'Education',
    'Pipeline Status',
    'Overall Score',
    'Recommendation',
    'Skills Score',
    'Experience Score',
    'Semantic Fit',
    'Impact Score',
    'Matched Required Skills',
    'Missing Required Skills',
    'Executive Summary',
  ];

  const sorted = [...candidates].sort(
    (a, b) => (b.screening?.overallScore ?? -1) - (a.screening?.overallScore ?? -1),
  );

  const rows = sorted.map((c, idx) => [
    idx + 1,
    c.resume.candidateName,
    c.resume.currentRole,
    c.resume.email,
    c.resume.location,
    c.resume.totalYearsExperience,
    c.resume.educationLevel,
    c.status,
    c.screening?.overallScore ?? '',
    c.screening?.recommendation ?? 'Unscreened',
    c.screening?.breakdown.skills ?? '',
    c.screening?.breakdown.experience ?? '',
    c.screening?.breakdown.semanticFit ?? '',
    c.screening?.breakdown.impact ?? '',
    c.screening?.matchedRequiredSkills.join('; ') ?? '',
    c.screening?.missingRequiredSkills.join('; ') ?? '',
    c.screening?.executiveSummary ?? '',
  ]);

  const csvContent = [headers, ...rows].map((row) => row.map(csvEscape).join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const slug = job.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  link.href = url;
  link.download = `talentlens-${slug}-screening.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
