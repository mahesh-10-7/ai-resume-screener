# TalentLens AI — Intelligent Resume Screening & Candidate Ranking

TalentLens AI is a modern, privacy-first AI-enabled resume screening web application built with React, TypeScript, Vite, and Tailwind CSS. It runs directly in the browser (ideal for GitHub Pages) and supports both **zero-key client-side NLP/ATS screening** and **live LLM screening** via Google Gemini or OpenAI-compatible APIs.

## Features

- **Multi-Format Client-Side Resume Parsing**: Upload batch `.pdf` (`pdfjs-dist`), `.docx` (`mammoth`), `.txt`, `.md` files, paste raw resume text, or load 5 built-in sample resumes.
- **Hybrid AI Screening Engine**:
  - **Local NLP + ATS Engine (Zero-Key Default)**: Normalizes skills across a 40+ skill taxonomy, computes BM25-inspired semantic fit against job descriptions, extracts non-overlapping work experience years, detects quantified impact metrics (`%`, `$`, scale), pulls verbatim evidence snippets, and generates tailored interview questions.
  - **Live LLM Mode (Optional)**: Connect a Google Gemini API key or any OpenAI-compatible endpoint directly in the UI for contextual hiring committee reasoning.
- **Customizable Job Rubric & Weights**: Configure role presets or custom job descriptions, required/nice-to-have skills, minimum years/education, custom AI instructions, and rubric weights.
- **Recruiter Workflow**: Ranked candidate leaderboard, tier & pipeline stage filtering, 5-dimension score breakdown, skill alignment matrix, local notes persistence, and 1-click CSV export.

## Local Development

```bash
npm install
npm run dev
```

## Testing & Build

```bash
npm test
npm run build
```

## GitHub Pages Deployment

This repository includes `.github/workflows/deploy.yml`, which automatically builds `./dist` and deploys to GitHub Pages on pushes to `main`.
