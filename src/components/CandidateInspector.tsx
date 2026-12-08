import React, { useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ExternalLink,
  FileText,
  GraduationCap,
  HelpCircle,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Quote,
  RefreshCw,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import { CandidateRecord, PipelineStatus } from '../types';
import { ScoreRing } from './ScoreRing';

interface CandidateInspectorProps {
  candidate: CandidateRecord | null;
  isScreening: boolean;
  onUpdateStatus: (id: string, status: PipelineStatus) => void;
  onUpdateNotes: (id: string, notes: string) => void;
  onRescreen: (id: string) => void;
  onDelete: (id: string) => void;
}

const STATUS_OPTIONS: Array<{ value: PipelineStatus; label: string; style: string }> = [
  { value: 'new', label: 'New', style: 'bg-slate-800 text-slate-300 border-slate-700' },
  { value: 'shortlisted', label: 'Shortlisted', style: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
  { value: 'interviewing', label: 'Interviewing', style: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30' },
  { value: 'rejected', label: 'Archived', style: 'bg-rose-500/15 text-rose-300 border-rose-500/30' },
];

export const CandidateInspector: React.FC<CandidateInspectorProps> = ({
  candidate,
  isScreening,
  onUpdateStatus,
  onUpdateNotes,
  onRescreen,
  onDelete,
}) => {
  const [showRawText, setShowRawText] = useState(false);

  if (!candidate) {
    return (
      <div className="flex h-full min-h-[420px] flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/50 p-8 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-400 mb-4">
          <Sparkles className="h-7 w-7" />
        </div>
        <h3 className="text-base font-bold text-slate-200">Select a Candidate to Inspect</h3>
        <p className="mt-1.5 max-w-md text-xs text-slate-400 leading-relaxed">
          Upload resumes or load the 5 sample candidates on the left, then click any candidate in the ranked leaderboard to view their AI scorecard, matched skills, evidence snippets, and tailored interview questions.
        </p>
      </div>
    );
  }

  const { resume, screening } = candidate;

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/75 shadow-lg overflow-hidden">
      {/* Header */}
      <div className="border-b border-slate-800 p-5 bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/30">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-extrabold text-white tracking-tight">{resume.candidateName}</h2>
              {screening && (
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold border ${
                    screening.recommendation === 'Strong Hire'
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                      : screening.recommendation === 'Shortlist'
                        ? 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30'
                        : screening.recommendation === 'Review'
                          ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                          : 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                  }`}
                >
                  {screening.recommendation}
                </span>
              )}
            </div>
            <p className="text-sm font-medium text-indigo-300">{resume.currentRole}</p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-slate-400">
              {resume.location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-slate-500" />
                  {resume.location}
                </span>
              )}
              {resume.email && (
                <span className="inline-flex items-center gap-1">
                  <Mail className="h-3.5 w-3.5 text-slate-500" />
                  {resume.email}
                </span>
              )}
              {resume.phone && (
                <span className="inline-flex items-center gap-1">
                  <Phone className="h-3.5 w-3.5 text-slate-500" />
                  {resume.phone}
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <Award className="h-3.5 w-3.5 text-slate-500" />
                ~{resume.totalYearsExperience} yrs exp
              </span>
              <span className="inline-flex items-center gap-1 capitalize">
                <GraduationCap className="h-3.5 w-3.5 text-slate-500" />
                {resume.educationLevel === 'none' ? 'Not specified' : resume.educationLevel}
              </span>
            </div>

            {resume.links.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {resume.links.map((link) => {
                  const href = link.startsWith('http') ? link : `https://${link}`;
                  return (
                    <a
                      key={link}
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-md bg-slate-800/80 px-2 py-0.5 text-[11px] text-indigo-300 hover:bg-slate-800 hover:text-indigo-200"
                    >
                      {link}
                      <ExternalLink className="h-2.5 w-2.5" />
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex items-center gap-4 shrink-0">
            {screening && (
              <div className="flex flex-col items-center">
                <ScoreRing score={screening.overallScore} size={74} strokeWidth={7} />
                <span className="mt-1 text-[10px] font-medium text-slate-400">
                  {screening.confidence}% conf.
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Action Strip */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-800/80">
          <div className="flex flex-wrap items-center gap-1.5">
            {STATUS_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onUpdateStatus(resume.id, opt.value)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                  candidate.status === opt.value
                    ? opt.style
                    : 'border-slate-800 bg-slate-950/50 text-slate-400 hover:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowRawText((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700"
            >
              <FileText className="h-3.5 w-3.5" />
              {showRawText ? 'Hide Raw Text' : 'Raw Resume'}
            </button>
            <button
              type="button"
              disabled={isScreening}
              onClick={() => onRescreen(resume.id)}
              className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-2.5 py-1 text-xs font-medium text-indigo-200 hover:bg-indigo-500/25 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isScreening ? 'animate-spin' : ''}`} />
              Re-screen
            </button>
            <button
              type="button"
              onClick={() => onDelete(resume.id)}
              className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
              title="Remove candidate"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="p-5 space-y-6">
        {showRawText ? (
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-300">
                Extracted Resume Text ({resume.fileName} · {resume.wordCount} words)
              </span>
            </div>
            <pre className="whitespace-pre-wrap font-mono text-xs text-slate-300 leading-relaxed max-h-[520px] overflow-y-auto">
              {resume.rawText}
            </pre>
          </div>
        ) : !screening ? (
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-6 text-center">
            <p className="text-sm text-slate-300 font-medium">This candidate has not been screened against the current rubric yet.</p>
            <button
              type="button"
              onClick={() => onRescreen(resume.id)}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Screen Candidate Now
            </button>
          </div>
        ) : (
          <>
            {/* Executive Summary */}
            <div className="rounded-xl border border-indigo-500/25 bg-indigo-500/5 p-4">
              <div className="flex items-center justify-between mb-1.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  AI Evaluation Summary
                </span>
                <span className="text-[11px] text-slate-400">Engine: {screening.engineUsed}</span>
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">{screening.executiveSummary}</p>
            </div>

            {/* 5-Dimension Breakdown */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                Weighted Rubric Breakdown
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                {(
                  [
                    ['Skills Match', screening.breakdown.skills],
                    ['Experience', screening.breakdown.experience],
                    ['Semantic Fit', screening.breakdown.semanticFit],
                    ['Impact', screening.breakdown.impact],
                    ['Education', screening.breakdown.education],
                  ] as const
                ).map(([label, val]) => (
                  <div key={label} className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                    <div className="flex items-baseline justify-between mb-1.5">
                      <span className="text-[11px] text-slate-400">{label}</span>
                      <span className="text-sm font-bold text-slate-100 tabular-nums">{val}%</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          val >= 80
                            ? 'bg-emerald-500'
                            : val >= 60
                              ? 'bg-indigo-500'
                              : val >= 45
                                ? 'bg-amber-500'
                                : 'bg-rose-500'
                        }`}
                        style={{ width: `${val}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Skill Matrix */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Skill Alignment Matrix</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
                  <div className="text-xs font-semibold text-emerald-300 mb-2 flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Matched Required ({screening.matchedRequiredSkills.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {screening.matchedRequiredSkills.length > 0 ? (
                      screening.matchedRequiredSkills.map((s) => (
                        <span
                          key={s}
                          className="rounded-md bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-xs text-emerald-200"
                        >
                          {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-slate-500">None detected</span>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
                  <div className="text-xs font-semibold text-rose-300 mb-2 flex items-center gap-1.5">
                    <XCircle className="h-3.5 w-3.5" />
                    Missing Required ({screening.missingRequiredSkills.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {screening.missingRequiredSkills.length > 0 ? (
                      screening.missingRequiredSkills.map((s) => (
                        <span
                          key={s}
                          className="rounded-md bg-rose-500/15 border border-rose-500/30 px-2 py-0.5 text-xs text-rose-200"
                        >
                          {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-emerald-400">All required skills covered</span>
                    )}
                  </div>
                </div>
              </div>

              {(screening.matchedNiceSkills.length > 0 || screening.bonusSkills.length > 0) && (
                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
                  <div className="text-xs font-semibold text-indigo-300 mb-2">
                    Preferred &amp; Adjacent Skills Detected
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {screening.matchedNiceSkills.map((s) => (
                      <span
                        key={s}
                        className="rounded-md bg-indigo-500/15 border border-indigo-500/30 px-2 py-0.5 text-xs text-indigo-200"
                      >
                        ★ {s}
                      </span>
                    ))}
                    {screening.bonusSkills.map((s) => (
                      <span
                        key={s}
                        className="rounded-md bg-slate-800 border border-slate-700 px-2 py-0.5 text-xs text-slate-300"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Strengths & Concerns */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-300 mb-2.5 flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4" />
                  Key Strengths
                </h3>
                <ul className="space-y-2 text-xs text-slate-200 leading-relaxed">
                  {screening.strengths.map((item, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="text-emerald-400 font-bold">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300 mb-2.5 flex items-center gap-1.5">
                  <AlertTriangle className="h-4 w-4" />
                  Gaps &amp; Verification Areas
                </h3>
                <ul className="space-y-2 text-xs text-slate-200 leading-relaxed">
                  {screening.concerns.map((item, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="text-amber-400 font-bold">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Evidence Snippets */}
            {screening.evidenceSnippets.length > 0 && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-1.5">
                  <Quote className="h-3.5 w-3.5 text-indigo-400" />
                  Resume Evidence Highlights
                </h3>
                <div className="space-y-2">
                  {screening.evidenceSnippets.map((snip, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5"
                    >
                      <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">
                        {snip.label}
                      </span>
                      <p className="mt-0.5 text-xs text-slate-300 leading-relaxed">&ldquo;{snip.excerpt}&rdquo;</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tailored Interview Questions */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-1.5">
                <HelpCircle className="h-3.5 w-3.5 text-indigo-400" />
                Tailored AI Interview Guide
              </h3>
              <div className="space-y-2.5">
                {screening.interviewQuestions.map((q, idx) => (
                  <div key={idx} className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="rounded-md bg-indigo-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-300">
                        {q.focus}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-100 leading-relaxed">{q.question}</p>
                    <p className="mt-1 text-[11px] text-slate-400">{q.rationale}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Recruiter Notes */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                <MessageSquare className="h-3.5 w-3.5 text-indigo-400" />
                Recruiter Notes (Saved Locally)
              </h3>
              <textarea
                rows={3}
                value={candidate.notes}
                onChange={(e) => onUpdateNotes(resume.id, e.target.value)}
                placeholder="Add interview feedback, compensation expectations, or hiring manager notes..."
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-xs text-slate-200 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
};
