import React, { useState } from 'react';
import { Briefcase, ChevronDown, ChevronUp, Plus, SlidersHorizontal, X } from 'lucide-react';
import { JOB_PRESETS } from '../data/presets';
import { EducationRequirement, JobProfile } from '../types';

interface JobConfigPanelProps {
  job: JobProfile;
  onChange: (next: JobProfile) => void;
}

export const JobConfigPanel: React.FC<JobConfigPanelProps> = ({ job, onChange }) => {
  const [expanded, setExpanded] = useState(true);
  const [showWeights, setShowWeights] = useState(false);
  const [reqSkillInput, setReqSkillInput] = useState('');
  const [niceSkillInput, setNiceSkillInput] = useState('');

  const addSkill = (type: 'requiredSkills' | 'niceToHaveSkills', value: string) => {
    const cleaned = value.trim();
    if (!cleaned) return;
    const list = job[type];
    if (!list.some((s) => s.toLowerCase() === cleaned.toLowerCase())) {
      onChange({ ...job, [type]: [...list, cleaned] });
    }
    if (type === 'requiredSkills') setReqSkillInput('');
    else setNiceSkillInput('');
  };

  const removeSkill = (type: 'requiredSkills' | 'niceToHaveSkills', skill: string) => {
    onChange({
      ...job,
      [type]: job[type].filter((s) => s !== skill),
    });
  };

  const handlePresetChange = (presetId: string) => {
    const found = JOB_PRESETS.find((p) => p.id === presetId);
    if (found) onChange({ ...found });
  };

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/75 shadow-lg overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-800/80">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-400">
            <Briefcase className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-100">Job Rubric &amp; Requirements</h2>
            <p className="text-[11px] text-slate-400">{job.requiredSkills.length} required skills · {job.requiredYears}+ yrs</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition"
          aria-label="Toggle job rubric"
        >
          {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
      </div>

      {expanded && (
        <div className="p-4 space-y-4">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Role Preset
            </label>
            <select
              value={JOB_PRESETS.some((p) => p.id === job.id) ? job.id : 'custom'}
              onChange={(e) => handlePresetChange(e.target.value)}
              className="w-full rounded-xl border border-slate-700/80 bg-slate-950 px-3 py-2 text-xs font-medium text-slate-100 focus:border-indigo-500 focus:outline-none"
            >
              {JOB_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title} ({p.department})
                </option>
              ))}
              {!JOB_PRESETS.some((p) => p.id === job.id) && <option value="custom">Custom Role</option>}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Role Title</label>
              <input
                type="text"
                value={job.title}
                onChange={(e) => onChange({ ...job, id: 'custom', title: e.target.value })}
                className="w-full rounded-xl border border-slate-700/80 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Min Experience (yrs)</label>
                <input
                  type="number"
                  min={0}
                  max={25}
                  value={job.requiredYears}
                  onChange={(e) => onChange({ ...job, requiredYears: Math.max(0, Number(e.target.value) || 0) })}
                  className="w-full rounded-xl border border-slate-700/80 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Min Education</label>
                <select
                  value={job.educationRequirement}
                  onChange={(e) =>
                    onChange({ ...job, educationRequirement: e.target.value as EducationRequirement })
                  }
                  className="w-full rounded-xl border border-slate-700/80 bg-slate-950 px-3 py-2 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="none">Any / Self-taught</option>
                  <option value="associate">Associate</option>
                  <option value="bachelor">Bachelor&apos;s</option>
                  <option value="master">Master&apos;s</option>
                  <option value="phd">Ph.D.</option>
                </select>
              </div>
            </div>
          </div>

          {/* Required Skills */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Required Skills</label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {job.requiredSkills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1 rounded-lg bg-indigo-500/15 border border-indigo-500/30 px-2 py-0.5 text-xs font-medium text-indigo-200"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill('requiredSkills', skill)}
                    className="text-indigo-300 hover:text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={reqSkillInput}
                onChange={(e) => setReqSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSkill('requiredSkills', reqSkillInput);
                  }
                }}
                placeholder="Add skill (e.g., GraphQL)"
                className="flex-1 rounded-xl border border-slate-700/80 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => addSkill('requiredSkills', reqSkillInput)}
                className="rounded-xl border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 transition"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Nice to Have Skills */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Nice-to-Have Skills</label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {job.niceToHaveSkills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-800 border border-slate-700 px-2 py-0.5 text-xs text-slate-300"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill('niceToHaveSkills', skill)}
                    className="text-slate-400 hover:text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={niceSkillInput}
                onChange={(e) => setNiceSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSkill('niceToHaveSkills', niceSkillInput);
                  }
                }}
                placeholder="Add preferred skill"
                className="flex-1 rounded-xl border border-slate-700/80 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => addSkill('niceToHaveSkills', niceSkillInput)}
                className="rounded-xl border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 transition"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Job Description</label>
            <textarea
              rows={4}
              value={job.description}
              onChange={(e) => onChange({ ...job, description: e.target.value })}
              className="w-full rounded-xl border border-slate-700/80 bg-slate-950 px-3 py-2 text-xs text-slate-200 leading-relaxed focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Custom AI Screening Instructions</label>
            <textarea
              rows={2}
              value={job.customInstructions}
              onChange={(e) => onChange({ ...job, customInstructions: e.target.value })}
              placeholder="e.g., Prioritize startup ownership and quantified latency wins..."
              className="w-full rounded-xl border border-slate-700/80 bg-slate-950 px-3 py-2 text-xs text-slate-200 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          {/* Weights toggle */}
          <div className="border-t border-slate-800 pt-3">
            <button
              type="button"
              onClick={() => setShowWeights((w) => !w)}
              className="flex w-full items-center justify-between text-xs font-medium text-slate-300 hover:text-white"
            >
              <span className="flex items-center gap-1.5">
                <SlidersHorizontal className="h-3.5 w-3.5 text-indigo-400" />
                Scoring Weights
              </span>
              <span className="text-[11px] text-slate-400">
                {showWeights ? 'Hide' : `${job.weights.skills}/${job.weights.experience}/${job.weights.semanticFit}/${job.weights.impact}/${job.weights.education}`}
              </span>
            </button>

            {showWeights && (
              <div className="mt-3 space-y-2.5">
                {(
                  [
                    ['skills', 'Skill Match'],
                    ['experience', 'Experience'],
                    ['semanticFit', 'Semantic Fit'],
                    ['impact', 'Quantified Impact'],
                    ['education', 'Education'],
                  ] as const
                ).map(([key, label]) => (
                  <div key={key}>
                    <div className="flex justify-between text-[11px] text-slate-400 mb-0.5">
                      <span>{label}</span>
                      <span className="font-semibold text-slate-200">{job.weights[key]}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={60}
                      value={job.weights[key]}
                      onChange={(e) =>
                        onChange({
                          ...job,
                          weights: { ...job.weights, [key]: Number(e.target.value) },
                        })
                      }
                      className="w-full accent-indigo-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
