import React, { useRef, useState } from 'react';
import { ClipboardPaste, FileUp, Loader2, Sparkles, UploadCloud, X } from 'lucide-react';

interface ResumeUploaderProps {
  isUploading: boolean;
  isScreening: boolean;
  candidateCount: number;
  onUploadFiles: (files: File[]) => Promise<void>;
  onPasteResume: (name: string, text: string) => Promise<void>;
  onLoadSamples: () => Promise<void>;
  onScreenAll: () => Promise<void>;
}

export const ResumeUploader: React.FC<ResumeUploaderProps> = ({
  isUploading,
  isScreening,
  candidateCount,
  onUploadFiles,
  onPasteResume,
  onLoadSamples,
  onScreenAll,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteName, setPasteName] = useState('');
  const [pasteText, setPasteText] = useState('');

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    await onUploadFiles(Array.from(fileList));
    if (inputRef.current) inputRef.current.value = '';
  };

  const submitPaste = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pasteText.trim()) return;
    await onPasteResume(pasteName.trim() || 'Pasted_Resume.txt', pasteText.trim());
    setPasteName('');
    setPasteText('');
    setPasteOpen(false);
  };

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 shadow-lg space-y-3.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
            <FileUp className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-100">Resume Intake</h2>
            <p className="text-[11px] text-slate-400">PDF, DOCX, TXT, or Markdown</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setPasteOpen(true)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-700 transition"
        >
          <ClipboardPaste className="h-3.5 w-3.5" />
          Paste Text
        </button>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={async (e) => {
          e.preventDefault();
          setDragging(false);
          await handleFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        className={`cursor-pointer rounded-xl border-2 border-dashed p-5 text-center transition ${
          dragging
            ? 'border-indigo-400 bg-indigo-500/10'
            : 'border-slate-700/80 bg-slate-950/60 hover:border-indigo-500/60 hover:bg-slate-950'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".pdf,.docx,.txt,.md"
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
        />
        {isUploading ? (
          <div className="flex flex-col items-center gap-2 text-indigo-300">
            <Loader2 className="h-7 w-7 animate-spin" />
            <p className="text-xs font-medium">Parsing resume files...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1.5">
            <UploadCloud className="h-7 w-7 text-indigo-400" />
            <p className="text-xs font-semibold text-slate-200">
              Drop resumes here or <span className="text-indigo-400 underline">browse files</span>
            </p>
            <p className="text-[11px] text-slate-500">Batch upload supported · Parsed locally in browser</p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onLoadSamples}
          disabled={isUploading || isScreening}
          className="rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 disabled:opacity-50 transition"
        >
          Load 5 Sample Resumes
        </button>
        <button
          type="button"
          onClick={onScreenAll}
          disabled={candidateCount === 0 || isScreening || isUploading}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-500 disabled:opacity-45 disabled:cursor-not-allowed transition"
        >
          {isScreening ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Screening...
            </>
          ) : (
            <>
              <Sparkles className="h-3.5 w-3.5" />
              Screen All ({candidateCount})
            </>
          )}
        </button>
      </div>

      {pasteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <form
            onSubmit={submitPaste}
            className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
              <h3 className="text-sm font-bold text-slate-100">Paste Resume Text</h3>
              <button
                type="button"
                onClick={() => setPasteOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Filename / Label (optional)
                </label>
                <input
                  type="text"
                  value={pasteName}
                  onChange={(e) => setPasteName(e.target.value)}
                  placeholder="e.g., Jane_Doe_Resume.txt"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Resume Content</label>
                <textarea
                  rows={10}
                  required
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                  placeholder="Paste full resume text here..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 leading-relaxed focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-800 px-5 py-3 bg-slate-900/90">
              <button
                type="button"
                onClick={() => setPasteOpen(false)}
                className="rounded-lg border border-slate-700 px-3.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
              >
                Add &amp; Screen
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
};
