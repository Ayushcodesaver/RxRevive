# RxRevive — Intelligent Resume and Job Description Matching System

> **Stack:** Next.js 16 + TypeScript + Clerk + Convex + Python FastAPI (scikit-learn). See [BUILD_STATUS.md](BUILD_STATUS.md) for the per-module state and setup steps.

One NLP engine scores a resume against a job description:

| | Traditional NLP |
|---|---|
| Technique | TF-IDF vectorization |
| Similarity | Cosine similarity on term vectors |
| Explainability | Every weight and shared term shown in the result |

The engine shares one skill taxonomy (151 skills, 8 categories) and one weighting
(60% similarity + 40% skill coverage), so every score is reproducible and traceable.

## Team

| Name | Roll Number |
|---|---|
| Aayush Sharma | 2401730128 |
| Bhragender Kumar Singh | 2401730131 |
| Gaurav | 2401730146 |

---

## Monorepo quick start

```bash
# 1. Python AI service (all NLP computation)
cd ai-backend
pip install -r requirements.txt
python -m pytest tests/               # 36 tests
uvicorn app.main:app --port 8000      # http://127.0.0.1:8000/docs

# 2. Web app (Next.js, the Ink design)
cd ../web
npm install
cp ../.env.example .env.local         # fill Clerk/Convex keys when ready
npm run dev                           # http://localhost:3000

# 3. Or everything in Docker
docker compose up --build
```

## Structure

```
web/          Next.js 16 App Router (TypeScript, Tailwind, the Ink design)
  app/(marketing)/   8 public pages
  app/(auth)/        Clerk sign-in / sign-up
  app/(dashboard)/   9 authenticated pages
  app/api/           server routes: analyze, extract, contact, datasets, evaluation, reports
convex/       schema + functions (users, analyses, datasets, evaluations, experiments, contacts)
ai-backend/   FastAPI service (the TF-IDF engine, evaluation, metrics, ReportLab PDFs)
datasets/     labelled CSV datasets for research evaluation
generated_reports/   PDFs written by the FastAPI service
```



## Pages (19, fully connected)

Home · About · Features · How It Works · Traditional NLP · Dataset & Research ·
Dashboard · Resume Analysis · Analysis Results · Reports · Datasets · Evaluation ·
Experiments · Profile · Settings · Contact · Login/Register · Architecture.

## API endpoints (FastAPI, /api/v1)

```
GET    /health                        service + engine status
GET    /skills                        the shared skill taxonomy
POST   /resumes/extract               extract resume text (PDF/DOCX/TXT)
POST   /analyze/traditional           run the TF-IDF engine
POST   /datasets/validate             inspect and validate a labelled CSV
POST   /evaluation/run                labelled evaluation of the engine
POST   /reports/generate              render the ReportLab PDF
GET    /reports/download/<filename>   download a generated report
```

Authentication: a Clerk JWT (verified against JWKS) or the service secret for
server-to-server calls. All endpoints validate input, return a structured JSON
envelope with request ids, and never fabricate data. Classification metrics
appear only after a labelled dataset evaluation has actually been run.

## API surface (Next.js, /api)

```
POST   /api/analyze/traditional       Clerk auth -> Convex record -> FastAPI
POST   /api/resumes/extract           upload proxy (secret stays server-side)
POST   /api/contact                   persists to Convex
POST   /api/assist                    Gemini-drafted resume improvements
POST   /api/datasets/validate         validation proxy
POST   /api/evaluation/run            evaluation proxy (+ persistence)
POST   /api/reports/generate          PDF proxy
GET    /api/reports/download/<file>   PDF streaming proxy
POST   /api/analyses/remove           owned-analysis delete
```

## Architecture

```
RxRevive/
├── web/                     ← Next.js 16 (Ink design, TypeScript, Tailwind)
│   ├── app/(marketing)/     ← 8 public pages
│   ├── app/(auth)/          ← Clerk sign-in / sign-up
│   ├── app/(dashboard)/     ← 9 authenticated pages
│   ├── app/api/             ← server routes proxying the AI service
│   ├── components/          ← chrome, analyzer, dashboard, ui
│   └── lib/                 ← api client, validation (zod), convex
├── convex/                  ← schema + functions (ownership checked)
├── ai-backend/              ← FastAPI: extraction, taxonomy, TF-IDF,
│                              evaluation + metrics, ReportLab reports, tests
├── datasets/                ← labelled CSV datasets for research experiments
├── generated_reports/       ← PDFs written by the FastAPI service
└── uploads/                 ← temp area (files parsed in memory, never stored)
```

## Security

- Upload validation: extension whitelist **and** content sniffing (%PDF / PK zip
  magic bytes), 8 MB limit, `secure_filename`, in-memory parsing (resume files
  are never written to disk).
- Passwords handled by Clerk; HTTP-only sessions; the Python secret never
  reaches the browser (all AI calls are proxied through Next.js server routes).
- Analyses are scoped to the logged-in user or guest session — report
  download/delete check ownership.
- No arbitrary file execution; datasets restricted to parsed CSV only.

## Matching logic (the engine)

1. Extract text from the uploaded resume (PDF/DOCX/TXT, in memory).
2. Preprocess: normalise → symbol handling (protects C++, C#, .NET) →
   tokenise → stop-word removal.
3. Extract skills from both documents with word-boundary regex over the
   curated taxonomy (with a synonym map: "ml" → "machine learning", …).
4. Engine similarity: TF-IDF cosine on unigrams + bigrams.
5. Final score = `0.6 × similarity + 0.4 × skill coverage` — the same
   formula every run.
6. Experience and education alignment, strengths, gaps, recommendations.
7. Results persisted to Convex through the Next.js API routes; PDF report
   generated on demand with ReportLab.

## Honest boundaries (by design)

- Match scores are similarity suggestions — **not** probabilities of employment
  and **not** hiring decisions. Every results page and PDF carries a disclaimer.
- No hardcoded scores, no invented accuracy values, no fabricated dataset
  statistics or source URLs.
- Precision/recall/F1 appear only after a labelled dataset evaluation is
  configured (Phase 6).
