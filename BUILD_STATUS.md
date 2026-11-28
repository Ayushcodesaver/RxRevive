# RxRevive Build Status

**Architecture**: Next.js 16 (web/) + Clerk + Convex (convex/) + Python FastAPI (ai-backend/)
**Engine**: Traditional NLP only — TF-IDF + cosine similarity over a 151-skill taxonomy. The
Sentence-BERT/Transformer engine and the "compare both" mode were removed from the codebase
(package, endpoints, pages, schema fields); the full history remains in git if ever needed.
**Design**: the Hallmark Ink system is preserved verbatim (white paper, hueless black, Epilogue, hairlines, one teal that means in). Tokens live in `web/app/globals.css` and `design.md`.
**Legacy Flask app**: removed (templates, Flask backend, `run.py`, SQLite db). All engine logic lives in `ai-backend/` and is covered by the pytest suite.

---

## Completed modules

### Python FastAPI service (ai-backend/) — WORKING, TESTED, RUNNING
| Module | Status | Notes |
|---|---|---|
| Text extraction (PDF/DOCX/TXT) | ✅ complete | PyMuPDF with pypdf fallback; content sniffing; in-memory only |
| Preprocessing + stop words | ✅ complete | Built-in list; C++/C#/.NET preserved |
| Skill taxonomy (151 skills, 8 categories) | ✅ complete | Word-boundary matching + synonym mapping |
| TF-IDF engine | ✅ complete | sklearn TfidfVectorizer (unigrams+bigrams), cosine, explainable details |
| Experience/education alignment | ✅ complete | Ported from the Flask implementation |
| Dataset loader + cleaner | ✅ complete | Column mapping, duplicates, missing values, honest reports |
| Labelled evaluation + metrics | ✅ complete | Two scoring variants (raw similarity baseline + hybrid final score), stratified splits, leakage dedupe, thresholds calibrated on the TRAIN split only, confusion matrix, ROC-AUC (binary), per-class report |
| ReportLab PDF reports | ✅ complete | Bytes-based renderer, stored locally, traversal-safe download |
| Gemini resume assist (AI-drafted summary + bullets) | ✅ complete, LIVE-VERIFIED | REST via httpx with header auth, JSON mode, model fallback chain, exponential backoff, 90 s per attempt with diagnostic logging; UI labelled AI-drafted with verify-first cautions |
| Clerk JWT verification | ✅ implemented | JWKS fetch + signature/issuer/audience/expiry checks (activates with `CLERK_JWT_ISSUER_DOMAIN`) |
| Service-secret channel | ✅ implemented | `X-API-Secret` + `X-User-Id` from the Next.js server routes |
| Celery/Redis background tasks | ✅ implemented | Optional; queues evaluation runs when `REDIS_URL` is set, inline otherwise |
| Structured JSON envelope + request ids + logging | ✅ complete | Never logs resume bodies or secrets |
| Pytest suite | ✅ 36 tests (35 passed, 1 skipped) | The skip is the Gemini test without `GEMINI_API_KEY`; includes an end-to-end TF-IDF evaluation |

### Next.js frontend (web/) — BUILDING, ALL 19 ROUTES SERVE
| Module | Status | Notes |
|---|---|---|
| Ink design system migration | ✅ complete | Tokens + components ported to `globals.css`; Epilogue + IBM Plex Mono self-hosted via next/font |
| Chrome (edge-aligned nav, dropdowns, mobile panel, mast footer) | ✅ complete | Dropdown/mobile behaviour via React state |
| Marketing pages (8) | ✅ complete | Home (Poster hero, score explained, match list), About, Features, How It Works, Traditional NLP, Research, Architecture, Contact |
| Auth pages (2) | ✅ complete | Clerk `<SignIn>/<SignUp>` when configured; Ink setup cards otherwise |
| Analyzer (client) | ✅ complete | react-hook-form + zod, dropzone → extraction, live results, honest errors |
| Dashboard pages (9) | ✅ complete | dashboard, resume-analysis, analysis-results/[id], reports, datasets, evaluation, experiments, profile, settings |
| Next API routes | ✅ complete | analyze/traditional, resumes/extract, contact, assist, datasets/validate, evaluation/run, reports/generate+download, analyses/remove — the Python secret never reaches the browser |
| Convex persistence | ✅ implemented | analyses, datasets, evaluations, contacts (server-side writes, ownership in every function) |
| Clerk session wiring | ✅ implemented | Providers gated on keys; middleware protects dashboard routes when configured |
| Vitest suite | ✅ 5 tests passing | score bands, config flags, zod schemas |

### Convex (convex/)
| Module | Status |
|---|---|
| schema.ts (7 tables, indexes; `analyses.engine` is `traditional` only) | ✅ written |
| users.ts (sync on first sign-in; first user becomes admin) | ✅ written |
| analyses.ts (create/list/get/remove/stats — ownership-checked) | ✅ written |
| datasets.ts, evaluations.ts, experiments.ts, contacts.ts | ✅ written |
| `_generated/` | ⏳ build shim committed; `npx convex dev` replaces it with the real codegen |

### Deployment
| Item | Status |
|---|---|
| ai-backend Dockerfile (no model weights to download) | ✅ written |
| web Dockerfile (standalone output) | ✅ written |
| docker-compose.yml (backend + web, optional redis profile) | ✅ written |
| .env.example (all keys, no values) | ✅ written |
| render.yaml (free plan is sufficient — no ML model to host) | ✅ written |

---

## Integration status (local environment)

| Integration | State | Remaining step |
|---|---|---|
| **Clerk** | ✅ CONFIGURED — dev keys in `web/.env.local`, issuer domain in `ai-backend/.env`; verified: `/dashboard` redirects guests to the Clerk sign-in | Production keys before a real deploy (`sk_test_` → `sk_live_`) |
| **Convex** | ✅ LIVE — deployment `polite-caiman-100` has the schema and all functions pushed (verified: a contact message persisted through the Next API route) | Re-run `npx convex dev` once after the schema change (single-engine `analyses`) |
| **Object storage** | ❌ not configured | Fill the `OBJECT_STORAGE_*` variables; reports currently persist to `generated_reports/` |
| **Redis** | ❌ not configured (evaluations run inline) | Set `REDIS_URL` and run `celery -A app.tasks.celery_app worker` |

The web app calls Convex through `anyApi` function references (web/lib/convex/generated.ts), so no
generated code is needed inside web/ — after changing convex/ functions, just push with `npx convex dev`.

Every unconfigured integration renders an explicit setup state in the UI — nothing pretends to be connected.

## Test results (executed, not claimed)

```
ai-backend:  36 tests: 35 passed, 1 skipped (pytest; the skip needs GEMINI_API_KEY)
web:          5 passed (vitest: score bands, config flags, zod schemas)
tsc:          clean (npx tsc --noEmit after a fresh next build)
next build:   production build succeeds; 19 app routes + 9 API routes compile
routes:       12 routes serve 200, 7 dashboard routes 307-redirect guests to Clerk sign-in;
              /transformer-nlp, /model-comparison and the old dynamic analyze route correctly 404
live chain:   POST web:3000/api/analyze/traditional -> FastAPI -> TF-IDF 43%
              (real computation: 0.6 x 23.5 similarity + 0.4 x 71.4 skill coverage)
report chain: guest via Next -> honest 401 "Sign in to generate reports.";
              via FastAPI (auth disabled dev mode) -> real PDF downloaded (%PDF-)
evaluation:   POST /api/evaluation/run on a 10-row CSV -> traditional only,
              similarity + final variants, confusion matrix returned
extract:      POST /api/resumes/extract (txt) -> 745 chars extracted
```

## Known limitations

- Guest analyses are sessionless: without Clerk/Convex nothing is persisted (reported in the response metadata as `persisted: false`).
- The Convex `_generated` directory is a build shim until the next `npx convex dev` (needed after the single-engine schema change).
- Contact messages require Convex; until then the route answers 503 with setup instructions.
- Admin dashboard (role-gated) is modelled in the schema (`users.role`) but no admin UI pages exist yet.
- Playwright browser E2E is not executed in this environment (no browser harness in CI); the end-to-end happy path was verified with live HTTP calls instead.

## Setup requirements

```bash
# 1. Python AI service
cd ai-backend
pip install -r requirements.txt
python -m pytest tests/          # 36 tests
uvicorn app.main:app --port 8000 # http://127.0.0.1:8000/docs

# 2. Web app
cd ../web
npm install
cp ../.env.example .env.local    # fill Clerk/Convex when ready
npm run dev                      # http://localhost:3000

# 3. Docker (both services)
docker compose up --build
```


---

## Deployment runbook

### Web (Vercel)

Everything is prepared (`web/vercel.json`, standalone only for Docker). Two options:

**Option A — dashboard (no CLI):**
1. Push the repo to GitHub (done).
2. On vercel.com: **Add New Project → Import** `Ayushcodesaver/RxRevive`.
3. Set **Root Directory** to `web`.
4. Environment variables (Production + Preview):
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` = your pk_test key
   - `CLERK_SECRET_KEY` = your sk_test key
   - `NEXT_PUBLIC_CONVEX_URL` = https://polite-caiman-100.convex.cloud
   - `PYTHON_API_URL` = the Render service URL (step below)
   - `PYTHON_API_SECRET` = the same secret the backend has
5. Deploy. Every git push to main now auto-deploys.

**Option B — CLI:**
```powershell
npx.cmd vercel login          # one browser click
npx.cmd vercel link           # from web/ (accept defaults)
npx.cmd vercel env add NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY production
npx.cmd vercel env add CLERK_SECRET_KEY production
npx.cmd vercel env add NEXT_PUBLIC_CONVEX_URL production
npx.cmd vercel env add PYTHON_API_URL production
npx.cmd vercel env add PYTHON_API_SECRET production
npx.cmd vercel --prod
```

### AI service (Render)

1. On dashboard.render.com: **New → Blueprint** → select this repository → **Apply**.
   Render reads `render.yaml` and builds `ai-backend/Dockerfile` (no model weights
   to download — the image is small and starts fast).
2. Set the two `sync: false` env vars in the Render dashboard:
   `PYTHON_API_SECRET` (same value as Vercel) and `CLERK_JWT_ISSUER_DOMAIN`.
3. Copy the service URL (e.g. `https://rxrevive-ai.onrender.com`) into the
   Vercel env var `PYTHON_API_URL`.

### Clerk on the deployed domain

Development instances work on any domain, so the first deploy runs as-is.
Before real users: activate the instance in the Clerk dashboard and swap to
production keys (`pk_live_`/`sk_live_`) in Vercel + the issuer domain in Render.

### Known deploy constraints

- The Render free plan (512 MB) is sufficient — the engine is scikit-learn TF-IDF.
- `generated_reports` on free Render plans is ephemeral per deploy; object
  storage (`OBJECT_STORAGE_*`) is the durable answer.


---

## Accuracy report (labelled dataset, 2026-11-20, re-run 2026-11-28)

**Terminology note:** match scores (e.g. "TF-IDF 43%") are MATCH SCORES for one
resume-job pair (0.6 x similarity + 0.4 x skill coverage), not accuracy. Accuracy comes
from the labelled evaluation below.

**Dataset:** Resume-Job Fit Dataset (Hugging Face, public), stratified sample fetched via the
datasets-server API, deduped against leakage (the dataset reuses resumes across pairs):
248 evaluated rows (112 Good Fit / 92 Potential Fit / 44 No Fit), 173/75 stratified
split, thresholds calibrated on the train split only. Test split: 75 rows.

**Results (test split, 75 rows) — re-executed 2026-11-28 with the current code:**

| Engine | Scoring variant | Accuracy | Precision (macro) | Recall (macro) | F1 (macro) |
|---|---|---|---|---|---|
| TF-IDF | similarity (baseline) | 41.3% | 0.465 | 0.416 | 0.358 |
| TF-IDF | hybrid final score | **44.0%** | 0.384 | 0.377 | 0.366 |

**Findings:**
1. The hybrid final score improves TF-IDF classification (+2.7 pts over the raw
   similarity baseline): skill coverage adds signal to the lexical engine.
2. **The dominant ceiling is DATA QUALITY, not the model.** The dataset audit found 158 job
   descriptions carrying CONFLICTING labels across rows, 54+ duplicate pairs, and label-block
   ordering in the split. Chance level on this test set is 49.3% (majority class = 37/75), so the
   measured accuracy (44.0%) is BELOW CHANCE: with 3 ordinal human-judgement classes and
   heavy label conflict, the engine is not yet a reliable CLASSIFIER on this dataset. It remains
   a solid MATCHING-score system (its real purpose). Honest paths to better measured
   accuracy: larger clean labelled samples, per-class label-consistency cleaning, and
   (optionally) a properly trained supervised head on top of the TF-IDF features.

**Honesty rules enforced:** thresholds calibrated on the train split only; no test label used
for calibration; similarity and classification metrics reported as distinct things; no metric
invented; below-chance results reported as below-chance.
