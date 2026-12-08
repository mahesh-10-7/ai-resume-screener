import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Cpu,
  Download,
  Search,
  Settings2,
  Sparkles,
  Trash2,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { JOB_PRESETS, SAMPLE_RESUMES } from './data/presets';
import { extractTextFromFile, parseResumeText } from './engine/resumeParser';
import { screenResume } from './engine/llmScreener';
import {
  AIConfig,
  CandidateRecord,
  JobProfile,
  PipelineStatus,
  RecommendationTier,
} from './types';
import { exportCandidatesCsv } from './utils/exportReport';
import { AISettingsModal } from './components/AISettingsModal';
import { CandidateInspector } from './components/CandidateInspector';
import { JobConfigPanel } from './components/JobConfigPanel';
import { ResumeUploader } from './components/ResumeUploader';
import { ScoreRing } from './components/ScoreRing';

const STORAGE_KEYS = {
  JOB: 'talentlens_job_v1',
  CANDIDATES: 'talentlens_candidates_v1',
  AI_CONFIG: 'talentlens_ai_config_v1',
};

const DEFAULT_AI_CONFIG: AIConfig = {
  mode: 'local',
  apiKey: '',
  model: 'gemini-2.5-flash',
  baseUrl: 'https://api.openai.com/v1',
};

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function App() {
  const [job, setJob] = useState<JobProfile>(() => loadStored(STORAGE_KEYS.JOB, JOB_PRESETS[0]));
  const [candidates, setCandidates] = useState<CandidateRecord[]>(() =>
    loadStored(STORAGE_KEYS.CANDIDATES, []),
  );
  const [aiConfig, setAiConfig] = useState<AIConfig>(() =>
    loadStored(STORAGE_KEYS.AI_CONFIG, DEFAULT_AI_CONFIG),
  );

  const [selectedId, setSelectedId] = useState<string | null>(() =>
    candidates.length > 0 ? candidates[0].resume.id : null,
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [tierFilter, setTierFilter] = useState<'ALL' | RecommendationTier>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | PipelineStatus>('ALL');
  const [isUploading, setIsUploading] = useState(false);
  const [isScreening, setIsScreening] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [bannerMessage, setBannerMessage] = useState<{ type: 'info' | 'warning'; text: string } | null>(
    null,
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.JOB, JSON.stringify(job));
  }, [job]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CANDIDATES, JSON.stringify(candidates));
  }, [candidates]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.AI_CONFIG, JSON.stringify(aiConfig));
  }, [aiConfig]);

  const screenList = async (recordsToScreen: CandidateRecord[], allRecords: CandidateRecord[]) => {
    setIsScreening(true);
    setBannerMessage(null);
    const warnings: string[] = [];
    const updatedMap = new Map<string, CandidateRecord>(allRecords.map((c) => [c.resume.id, c]));

    for (const record of recordsToScreen) {
      const { result, warning } = await screenResume(record.resume, job, aiConfig);
      if (warning) warnings.push(warning);
      updatedMap.set(record.resume.id, {
        ...record,
        screening: result,
        screenedAt: new Date().toISOString(),
      });
    }

    const nextList = Array.from(updatedMap.values());
    setCandidates(nextList);
    setIsScreening(false);

    if (warnings.length > 0) {
      setBannerMessage({ type: 'warning', text: warnings[0] });
    }
  };

  const handleUploadFiles = async (files: File[]) => {
    setIsUploading(true);
    setBannerMessage(null);
    try {
      const newRecords: CandidateRecord[] = [];
      const extraSkills = [...job.requiredSkills, ...job.niceToHaveSkills];

      for (const file of files) {
        const { rawText, fileType } = await extractTextFromFile(file);
        if (!rawText.trim()) continue;
        const parsed = parseResumeText(rawText, {
          fileName: file.name,
          fileSize: file.size,
          fileType,
          extraSkills,
        });
        newRecords.push({
          resume: parsed,
          status: 'new',
          notes: '',
        });
      }

      if (newRecords.length === 0) {
        setBannerMessage({
          type: 'warning',
          text: 'Could not extract readable text from the selected file(s). Try PDF, DOCX, TXT, or Markdown.',
        });
        return;
      }

      const combined = [...newRecords, ...candidates];
      setCandidates(combined);
      setSelectedId(newRecords[0].resume.id);
      await screenList(newRecords, combined);
    } catch (err) {
      setBannerMessage({
        type: 'warning',
        text: err instanceof Error ? err.message : 'Failed to parse one or more resume files.',
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handlePasteResume = async (fileName: string, rawText: string) => {
    const parsed = parseResumeText(rawText, {
      fileName,
      fileType: 'txt',
      extraSkills: [...job.requiredSkills, ...job.niceToHaveSkills],
    });
    const record: CandidateRecord = { resume: parsed, status: 'new', notes: '' };
    const combined = [record, ...candidates];
    setCandidates(combined);
    setSelectedId(parsed.id);
    await screenList([record], combined);
  };

  const handleLoadSamples = async () => {
    const extraSkills = [...job.requiredSkills, ...job.niceToHaveSkills];
    const existingNames = new Set(candidates.map((c) => c.resume.fileName));
    const freshSamples = SAMPLE_RESUMES.filter((s) => !existingNames.has(s.fileName)).map((s) => {
      const parsed = parseResumeText(s.rawText, {
        fileName: s.fileName,
        fileType: 'sample',
        extraSkills,
      });
      return { resume: parsed, status: 'new' as PipelineStatus, notes: '' };
    });

    if (freshSamples.length === 0) {
      setBannerMessage({ type: 'info', text: 'All 5 sample resumes are already loaded.' });
      return;
    }

    const combined = [...freshSamples, ...candidates];
    setCandidates(combined);
    setSelectedId(freshSamples[0].resume.id);
    await screenList(freshSamples, combined);
  };

  const handleScreenAll = async () => {
    if (candidates.length === 0) return;
    await screenList(candidates, candidates);
  };

  const handleRescreenOne = async (id: string) => {
    const target = candidates.find((c) => c.resume.id === id);
    if (!target) return;
    await screenList([target], candidates);
  };

  const handleUpdateStatus = (id: string, status: PipelineStatus) => {
    setCandidates((prev) => prev.map((c) => (c.resume.id === id ? { ...c, status } : c)));
  };

  const handleUpdateNotes = (id: string, notes: string) => {
    setCandidates((prev) => prev.map((c) => (c.resume.id === id ? { ...c, notes } : c)));
  };

  const handleDelete = (id: string) => {
    const remaining = candidates.filter((c) => c.resume.id !== id);
    setCandidates(remaining);
    if (selectedId === id) {
      setSelectedId(remaining[0]?.resume.id ?? null);
    }
  };

  const handleClearAll = () => {
    setCandidates([]);
    setSelectedId(null);
    setBannerMessage(null);
  };

  const filteredCandidates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...candidates]
      .filter((c) => {
        if (tierFilter !== 'ALL' && c.screening?.recommendation !== tierFilter) return false;
        if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
        if (!q) return true;
        return (
          c.resume.candidateName.toLowerCase().includes(q) ||
          c.resume.currentRole.toLowerCase().includes(q) ||
          c.resume.detectedSkills.some((s) => s.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => (b.screening?.overallScore ?? -1) - (a.screening?.overallScore ?? -1));
  }, [candidates, searchQuery, tierFilter, statusFilter]);

  const selectedCandidate = useMemo(
    () => candidates.find((c) => c.resume.id === selectedId) ?? filteredCandidates[0] ?? null,
    [candidates, selectedId, filteredCandidates],
  );

  const metrics = useMemo(() => {
    const screened = candidates.filter((c) => c.screening);
    const strongOrShortlist = screened.filter(
      (c) => c.screening!.recommendation === 'Strong Hire' || c.screening!.recommendation === 'Shortlist',
    ).length;
    const avgScore =
      screened.length > 0
        ? Math.round(screened.reduce((sum, c) => sum + c.screening!.overallScore, 0) / screened.length)
        : 0;
    const topScore =
      screened.length > 0 ? Math.max(...screened.map((c) => c.screening!.overallScore)) : 0;
    return { total: candidates.length, screened: screened.length, strongOrShortlist, avgScore, topScore };
  }, [candidates]);

  const activeEngineLabel =
    aiConfig.mode === 'local' || !aiConfig.apiKey.trim()
      ? 'Local NLP + ATS'
      : aiConfig.mode === 'gemini'
        ? `Gemini (${aiConfig.model || 'gemini-2.5-flash'})`
        : `LLM (${aiConfig.model || 'gpt-4o-mini'})`;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-slate-950/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/25">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-extrabold tracking-tight text-white">TalentLens AI</h1>
                <span className="rounded-full bg-indigo-500/15 border border-indigo-500/30 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-300">
                  Resume Screener
                </span>
              </div>
              <p className="text-xs text-slate-400 truncate max-w-[280px] sm:max-w-md">
                Active Role: <span className="text-slate-200 font-medium">{job.title}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-indigo-500/50 hover:bg-slate-800 transition"
            >
              {aiConfig.mode === 'local' || !aiConfig.apiKey.trim() ? (
                <Cpu className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
              )}
              <span>{activeEngineLabel}</span>
              <Settings2 className="h-3.5 w-3.5 text-slate-400" />
            </button>

            <button
              type="button"
              disabled={candidates.length === 0}
              onClick={() => exportCandidatesCsv(candidates, job)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>

            {candidates.length > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 transition"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 sm:px-6 py-5 space-y-5">
        {bannerMessage && (
          <div
            className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-xs ${
              bannerMessage.type === 'warning'
                ? 'border-amber-500/30 bg-amber-500/10 text-amber-200'
                : 'border-indigo-500/30 bg-indigo-500/10 text-indigo-200'
            }`}
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{bannerMessage.text}</span>
            </div>
            <button type="button" onClick={() => setBannerMessage(null)} className="hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-slate-400">Candidates Loaded</p>
              <p className="mt-1 text-2xl font-extrabold text-white tabular-nums">{metrics.total}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 text-slate-300">
              <Users className="h-5 w-5" />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-slate-400">Strong / Shortlist</p>
              <p className="mt-1 text-2xl font-extrabold text-emerald-400 tabular-nums">
                {metrics.strongOrShortlist}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-slate-400">Average Match Score</p>
              <p className="mt-1 text-2xl font-extrabold text-indigo-300 tabular-nums">
                {metrics.screened > 0 ? `${metrics.avgScore}%` : '—'}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-slate-400">Top Candidate Score</p>
              <p className="mt-1 text-2xl font-extrabold text-white tabular-nums">
                {metrics.screened > 0 ? `${metrics.topScore}%` : '—'}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/15 text-violet-400">
              <Sparkles className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Workspace Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Rail: Intake & Job Rubric */}
          <div className="lg:col-span-4 xl:col-span-3 space-y-5">
            <ResumeUploader
              isUploading={isUploading}
              isScreening={isScreening}
              candidateCount={candidates.length}
              onUploadFiles={handleUploadFiles}
              onPasteResume={handlePasteResume}
              onLoadSamples={handleLoadSamples}
              onScreenAll={handleScreenAll}
            />
            <JobConfigPanel job={job} onChange={setJob} />
          </div>

          {/* Right Area: Ranked Leaderboard + Deep Inspector */}
          <div className="lg:col-span-8 xl:col-span-9 grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            {/* Ranked Candidate List */}
            <section className="xl:col-span-5 rounded-2xl border border-slate-800 bg-slate-900/75 shadow-lg overflow-hidden">
              <div className="border-b border-slate-800 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-slate-100">
                    Ranked Leaderboard ({filteredCandidates.length})
                  </h2>
                </div>

                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter by name, role, or skill..."
                    className="w-full rounded-xl border border-slate-700/80 bg-slate-950 pl-8 pr-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={tierFilter}
                    onChange={(e) => setTierFilter(e.target.value as 'ALL' | RecommendationTier)}
                    className="rounded-xl border border-slate-700/80 bg-slate-950 px-2.5 py-1.5 text-[11px] text-slate-200 focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="ALL">All Tiers</option>
                    <option value="Strong Hire">Strong Hire</option>
                    <option value="Shortlist">Shortlist</option>
                    <option value="Review">Review</option>
                    <option value="Hold">Hold</option>
                  </select>

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as 'ALL' | PipelineStatus)}
                    className="rounded-xl border border-slate-700/80 bg-slate-950 px-2.5 py-1.5 text-[11px] text-slate-200 focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="ALL">All Stages</option>
                    <option value="new">New</option>
                    <option value="shortlisted">Shortlisted</option>
                    <option value="interviewing">Interviewing</option>
                    <option value="rejected">Archived</option>
                  </select>
                </div>
              </div>

              <div className="divide-y divide-slate-800/70 max-h-[680px] overflow-y-auto">
                {filteredCandidates.length === 0 ? (
                  <div className="p-8 text-center">
                    <p className="text-xs font-medium text-slate-400">
                      {candidates.length === 0
                        ? 'No candidates yet. Drop PDF/DOCX/TXT resumes or click "Load 5 Sample Resumes".'
                        : 'No candidates match your active filters.'}
                    </p>
                  </div>
                ) : (
                  filteredCandidates.map((c, idx) => {
                    const isSelected = selectedCandidate?.resume.id === c.resume.id;
                    return (
                      <button
                        key={c.resume.id}
                        type="button"
                        onClick={() => setSelectedId(c.resume.id)}
                        className={`w-full text-left p-3.5 transition flex items-center gap-3 ${
                          isSelected
                            ? 'bg-indigo-500/12 border-l-2 border-l-indigo-400'
                            : 'hover:bg-slate-800/40'
                        }`}
                      >
                        <div className="text-[11px] font-bold text-slate-500 w-5 shrink-0 tabular-nums">
                          #{idx + 1}
                        </div>

                        {c.screening ? (
                          <ScoreRing score={c.screening.overallScore} size={50} strokeWidth={5} />
                        ) : (
                          <div className="h-[50px] w-[50px] rounded-full border-2 border-dashed border-slate-700 flex items-center justify-center text-[10px] text-slate-500 shrink-0">
                            —
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-sm font-bold text-slate-100">
                              {c.resume.candidateName}
                            </p>
                            {c.status !== 'new' && (
                              <span
                                className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${
                                  c.status === 'shortlisted'
                                    ? 'bg-emerald-500/15 text-emerald-300'
                                    : c.status === 'interviewing'
                                      ? 'bg-indigo-500/15 text-indigo-300'
                                      : 'bg-rose-500/15 text-rose-300'
                                }`}
                              >
                                {c.status}
                              </span>
                            )}
                          </div>
                          <p className="truncate text-xs text-slate-400">{c.resume.currentRole}</p>

                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                            {c.screening && (
                              <span
                                className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                                  c.screening.recommendation === 'Strong Hire'
                                    ? 'bg-emerald-500/15 text-emerald-300'
                                    : c.screening.recommendation === 'Shortlist'
                                      ? 'bg-indigo-500/15 text-indigo-300'
                                      : c.screening.recommendation === 'Review'
                                        ? 'bg-amber-500/15 text-amber-300'
                                        : 'bg-rose-500/15 text-rose-300'
                                }`}
                              >
                                {c.screening.recommendation}
                              </span>
                            )}
                            <span className="text-[10px] text-slate-500">
                              ~{c.resume.totalYearsExperience}y exp
                            </span>
                            {c.screening && (
                              <span className="text-[10px] text-slate-500">
                                · {c.screening.matchedRequiredSkills.length}/
                                {c.screening.matchedRequiredSkills.length +
                                  c.screening.missingRequiredSkills.length}{' '}
                                skills
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </section>

            {/* Candidate Deep-Dive Inspector */}
            <section className="xl:col-span-7">
              <CandidateInspector
                candidate={selectedCandidate}
                isScreening={isScreening}
                onUpdateStatus={handleUpdateStatus}
                onUpdateNotes={handleUpdateNotes}
                onRescreen={handleRescreenOne}
                onDelete={handleDelete}
              />
            </section>
          </div>
        </div>
      </main>

      <AISettingsModal
        open={settingsOpen}
        config={aiConfig}
        onChange={setAiConfig}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
}

export default App;
