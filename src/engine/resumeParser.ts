import { EducationRequirement, ParsedResume } from '../types';
import { detectAllSkills } from './skillTaxonomy';

const EDUCATION_RANK: Record<EducationRequirement, number> = {
  none: 0,
  associate: 1,
  bachelor: 2,
  master: 3,
  phd: 4,
};

export function compareEducation(a: EducationRequirement, b: EducationRequirement): number {
  return EDUCATION_RANK[a] - EDUCATION_RANK[b];
}

export async function extractTextFromFile(file: File): Promise<{
  rawText: string;
  fileType: ParsedResume['fileType'];
}> {
  const lowerName = file.name.toLowerCase();

  if (lowerName.endsWith('.pdf')) {
    const pdfjsLib = await import('pdfjs-dist');
    if (typeof window !== 'undefined' && pdfjsLib.GlobalWorkerOptions) {
      pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
        'pdfjs-dist/build/pdf.worker.min.mjs',
        import.meta.url,
      ).toString();
    }
    const buffer = await file.arrayBuffer();
    const doc = await pdfjsLib.getDocument({ data: new Uint8Array(buffer) }).promise;
    const pages: string[] = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      const strings = content.items
        .map((item) => ('str' in item ? item.str : ''))
        .filter(Boolean);
      pages.push(strings.join(' '));
    }
    return { rawText: pages.join('\n\n').trim(), fileType: 'pdf' };
  }

  if (lowerName.endsWith('.docx')) {
    const mammoth = await import('mammoth');
    const buffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer: buffer });
    return { rawText: result.value.trim(), fileType: 'docx' };
  }

  if (lowerName.endsWith('.md')) {
    return { rawText: (await file.text()).trim(), fileType: 'md' };
  }

  return { rawText: (await file.text()).trim(), fileType: 'txt' };
}

function extractEmail(text: string): string {
  const match = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  return match ? match[0] : '';
}

function extractPhone(text: string): string {
  const match = text.match(/(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]?\d{3}[\s.-]?\d{4}/);
  return match ? match[0].trim() : '';
}

function extractLinks(text: string): string[] {
  const matches = text.match(
    /(?:https?:\/\/)?(?:www\.)?(?:github\.com|linkedin\.com|gitlab\.com|dribbble\.com|behance\.net|huggingface\.co)\/[a-zA-Z0-9_./-]+/gi,
  );
  if (!matches) return [];
  return Array.from(new Set(matches.map((m) => m.replace(/[.,;)]+$/, ''))));
}

function extractCandidateName(text: string, fileName: string): string {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 1 && l.length < 65);

  const ignoreHeaders = /^(resume|curriculum vitae|cv|profile|summary|contact|experience|education|skills)$/i;
  for (const line of lines.slice(0, 6)) {
    if (ignoreHeaders.test(line)) continue;
    if (/@|http|www\.|\d{3}[-.\s]\d{3}/i.test(line)) continue;
    const cleaned = line
      .replace(/,?\s*(Ph\.?D\.?|M\.?S\.?|MBA|M\.?Sc\.?|B\.?S\.?)$/i, '')
      .split(/[|•]/)[0]
      .trim();
    const words = cleaned.split(/\s+/);
    if (words.length >= 2 && words.length <= 4 && /^[a-zA-Z.\-' ]+$/.test(cleaned)) {
      return cleaned
        .split(/\s+/)
        .map((w) => (w === w.toUpperCase() ? w[0] + w.slice(1).toLowerCase() : w))
        .join(' ');
    }
  }

  // Fallback from fileName
  return fileName
    .replace(/\.[^.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\b(resume|cv|final|updated)\b/gi, '')
    .trim() || 'Unnamed Candidate';
}

function extractLocation(text: string): string {
  const topLines = text.split(/\r?\n/).slice(0, 6).join(' ');
  const cityState = topLines.match(/\b([A-Z][a-zA-Z.\s]{2,20},\s*(?:[A-Z]{2}|Remote|UK|Canada|India|Germany))\b/);
  if (cityState) return cityState[1].trim();
  if (/\bremote\b/i.test(topLines)) return 'Remote';
  return '';
}

function extractCurrentRole(text: string): string {
  const expMatch = text.match(
    /(?:EXPERIENCE|WORK HISTORY|EMPLOYMENT)\s*[\r\n]+([^\r\n|—–-]{3,55})\s*[—–-]/i,
  );
  if (expMatch) return expMatch[1].trim();

  const roleMatch = text.match(
    /\b((?:Staff|Principal|Senior|Lead|Junior|Associate|Applied)?\s*(?:Full[- ]Stack|Frontend|Backend|Software|ML|Machine Learning|AI|Data|Product|Platform|DevOps)\s*(?:Engineer|Developer|Scientist|Designer|Architect|Analyst))\b/i,
  );
  return roleMatch ? roleMatch[1].trim() : 'Candidate';
}

function extractExperienceYears(text: string): number {
  const explicitMatches = Array.from(
    text.matchAll(/\b(\d{1,2})\+?\s*(?:years?|yrs?)\s+(?:of\s+)?(?:professional\s+|industry\s+|software\s+|engineering\s+|design\s+|relevant\s+)?experience\b/gi),
  );
  const explicitYears = explicitMatches.map((m) => Number(m[1])).filter((n) => n > 0 && n <= 40);

  // Only inspect experience section if present so education dates aren't counted as work years
  const expSectionMatch = text.match(/(?:EXPERIENCE|WORK HISTORY|EMPLOYMENT)([\s\S]*?)(?:EDUCATION|SKILLS|CERTIFICATIONS|PROJECTS|$)/i);
  const scopeText = expSectionMatch ? expSectionMatch[1] : text;

  const currentYear = new Date().getFullYear();
  const ranges: Array<[number, number]> = [];
  const rangeRegex = /\b(20\d{2}|19\d{2})\s*[-–—to]+\s*(20\d{2}|19\d{2}|present|current|now)\b/gi;
  for (const match of scopeText.matchAll(rangeRegex)) {
    const start = Number(match[1]);
    const rawEnd = match[2].toLowerCase();
    const end = /present|current|now/.test(rawEnd) ? currentYear : Number(rawEnd);
    if (start >= 1980 && end >= start && end <= currentYear + 1) {
      ranges.push([start, end]);
    }
  }

  let mergedYears = 0;
  if (ranges.length > 0) {
    ranges.sort((a, b) => a[0] - b[0]);
    const merged: Array<[number, number]> = [ranges[0]];
    for (let i = 1; i < ranges.length; i++) {
      const prev = merged[merged.length - 1];
      const curr = ranges[i];
      if (curr[0] <= prev[1]) {
        prev[1] = Math.max(prev[1], curr[1]);
      } else {
        merged.push(curr);
      }
    }
    mergedYears = merged.reduce((sum, [s, e]) => sum + Math.max(1, e - s), 0);
  }

  const maxExplicit = explicitYears.length > 0 ? Math.max(...explicitYears) : 0;
  return Math.min(35, Math.max(maxExplicit, mergedYears));
}

function extractEducation(text: string): { level: EducationRequirement; degrees: string[] } {
  const degrees: string[] = [];
  const lines = text.split(/\r?\n/);

  for (const line of lines) {
    if (/\b(Ph\.?D\.?|Doctorate|M\.?S\.?|M\.?Sc\.?|Master'?s|MBA|B\.?S\.?|B\.?A\.?|B\.?Tech|B\.?E\.?|Bachelor'?s|Associate\s+Degree)\b/i.test(line)) {
      const cleaned = line.trim();
      if (cleaned.length <= 120) degrees.push(cleaned);
    }
  }

  let level: EducationRequirement = 'none';
  if (/\b(ph\.?d\.?|doctorate)\b/i.test(text)) level = 'phd';
  else if (/\b(master'?s|m\.?s\.?|m\.?sc\.?|mba|m\.?tech)\b/i.test(text)) level = 'master';
  else if (/\b(bachelor'?s|b\.?s\.?|b\.?a\.?|b\.?tech|b\.?e\.?|b\.?sc\.?)\b/i.test(text)) level = 'bachelor';
  else if (/\b(associate\s+degree|a\.?s\.?\s+in)\b/i.test(text)) level = 'associate';

  return { level, degrees: Array.from(new Set(degrees)).slice(0, 4) };
}

export function parseResumeText(
  rawText: string,
  meta: {
    id?: string;
    fileName: string;
    fileSize?: number;
    fileType?: ParsedResume['fileType'];
    extraSkills?: string[];
  },
): ParsedResume {
  const normalizedText = rawText.replace(/\u0000/g, '').trim();
  const education = extractEducation(normalizedText);

  return {
    id: meta.id ?? crypto.randomUUID(),
    fileName: meta.fileName,
    fileSize: meta.fileSize ?? new Blob([normalizedText]).size,
    fileType: meta.fileType ?? 'txt',
    rawText: normalizedText,
    extractedAt: new Date().toISOString(),
    candidateName: extractCandidateName(normalizedText, meta.fileName),
    email: extractEmail(normalizedText),
    phone: extractPhone(normalizedText),
    location: extractLocation(normalizedText),
    links: extractLinks(normalizedText),
    currentRole: extractCurrentRole(normalizedText),
    totalYearsExperience: extractExperienceYears(normalizedText),
    educationLevel: education.level,
    degrees: education.degrees,
    detectedSkills: detectAllSkills(normalizedText, meta.extraSkills),
    wordCount: normalizedText.split(/\s+/).filter(Boolean).length,
  };
}
