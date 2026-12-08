import React from 'react';
import { Cpu, KeyRound, ShieldCheck, Sparkles, X } from 'lucide-react';
import { AIConfig, AIProviderMode } from '../types';

interface AISettingsModalProps {
  open: boolean;
  config: AIConfig;
  onChange: (next: AIConfig) => void;
  onClose: () => void;
}

const MODES: Array<{
  id: AIProviderMode;
  title: string;
  subtitle: string;
  defaultModel: string;
  defaultBaseUrl: string;
}> = [
  {
    id: 'local',
    title: 'Zero-Key Local NLP + ATS Engine',
    subtitle: 'Runs 100% client-side with skill taxonomy normalization, BM25 semantic scoring, and impact extraction. No API key needed.',
    defaultModel: 'local-nlp-v1',
    defaultBaseUrl: '',
  },
  {
    id: 'gemini',
    title: 'Google Gemini API (Live LLM)',
    subtitle: 'Connect your Gemini API key from Google AI Studio for deep contextual reasoning and custom rubric synthesis.',
    defaultModel: 'gemini-2.5-flash',
    defaultBaseUrl: '',
  },
  {
    id: 'openai',
    title: 'OpenAI-Compatible API (OpenAI / Groq / OpenRouter)',
    subtitle: 'Use any OpenAI-compatible chat/completions endpoint directly from your browser.',
    defaultModel: 'gpt-4o-mini',
    defaultBaseUrl: 'https://api.openai.com/v1',
  },
];

export const AISettingsModal: React.FC<AISettingsModalProps> = ({
  open,
  config,
  onChange,
  onClose,
}) => {
  if (!open) return null;

  const selectMode = (mode: AIProviderMode) => {
    const preset = MODES.find((m) => m.id === mode)!;
    onChange({
      ...config,
      mode,
      model: preset.defaultModel,
      baseUrl: preset.defaultBaseUrl || config.baseUrl,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-xl rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">AI Screening Engine Settings</h2>
              <p className="text-xs text-slate-400">Choose between instant zero-key screening or live LLM evaluation</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          <div className="space-y-2.5">
            {MODES.map((m) => {
              const active = config.mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => selectMode(m.id)}
                  className={`w-full text-left rounded-xl border p-4 transition ${
                    active
                      ? 'border-indigo-500 bg-indigo-500/10'
                      : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {m.id === 'local' ? (
                        <Cpu className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <KeyRound className="h-4 w-4 text-indigo-400" />
                      )}
                      <span className="font-semibold text-sm text-slate-100">{m.title}</span>
                    </div>
                    <span
                      className={`h-4 w-4 rounded-full border flex items-center justify-center ${
                        active ? 'border-indigo-400' : 'border-slate-600'
                      }`}
                    >
                      {active && <span className="h-2 w-2 rounded-full bg-indigo-400" />}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">{m.subtitle}</p>
                </button>
              );
            })}
          </div>

          {config.mode !== 'local' && (
            <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  {config.mode === 'gemini' ? 'Gemini API Key' : 'API Key'}
                </label>
                <input
                  type="password"
                  value={config.apiKey}
                  onChange={(e) => onChange({ ...config, apiKey: e.target.value })}
                  placeholder={config.mode === 'gemini' ? 'AIza...' : 'sk-...'}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Model ID</label>
                  <input
                    type="text"
                    value={config.model}
                    onChange={(e) => onChange({ ...config, model: e.target.value })}
                    placeholder={config.mode === 'gemini' ? 'gemini-2.5-flash' : 'gpt-4o-mini'}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                {config.mode === 'openai' && (
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Base URL</label>
                    <input
                      type="text"
                      value={config.baseUrl}
                      onChange={(e) => onChange({ ...config, baseUrl: e.target.value })}
                      placeholder="https://api.openai.com/v1"
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
                    />
                  </div>
                )}
              </div>

              <div className="flex items-start gap-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 px-3 py-2 text-xs text-emerald-300">
                <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  Your API key is stored only in your browser&apos;s localStorage and sent directly to your chosen provider. If an API call fails, TalentLens automatically falls back to the Local NLP + ATS engine.
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end border-t border-slate-800 px-6 py-3.5 bg-slate-900/90">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
