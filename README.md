# HIRE.AI 2.0

Full-Stack AI Career Intelligence & Technical Assessment Platform built with **100% JavaScript** (React + Vite + Tailwind CSS + Node.js + Express + MongoDB/Mongoose + Google Gemini API).

## Architecture Overview

- **Frontend (`client/`):** React 18, Vite, Tailwind CSS dark SaaS UI, React Router, Axios (with JWT interceptors), Context API (`AuthContext`, `ToastContext`), Recharts visualizations, CodeMirror 6 JavaScript editor, Web Speech API voice capture, and an isolated Web Worker sandbox (`jsTestWorker.js`) for browser-side candidate code execution.
- **Backend (`server/`):** Modular Express MVC + Service Layer with centralized `AppError` handling, `zod` request/env validation, `helmet` security headers, strict CORS allowlist, `express-rate-limit`, `bcryptjs` + JWT auth, RBAC (`candidate` / `recruiter`), `multer` + `pdf-parse` resume extraction, and modular AI services under `server/src/services/ai/`.

## Phase Status

- [x] **Phase 1:** Core Infrastructure, Express security/validation/error middleware, MongoDB Atlas connector, `/api/v1/health`, and Dark SaaS UI shell.
- [x] **Phase 2:** Authentication, `User` & `CandidateProfile` models, JWT, `bcryptjs`, RBAC, protected routes, and Candidate Profile editor.
- [x] **Phase 3:** PDF Resume Upload (5 MB cap + `%PDF-` magic-byte validation), text extraction (`pdf-parse`), deterministic fallback & `resumeAiService`.
- [x] **Phase 4:** Recruiter Job Openings (`Job`), Candidate Applications (`Application`), weighted skill-gap matching (`matchingAiService`).
- [x] **Phase 5:** Interview Studio (`Interview`, `interviewAiService`) with Technical / HR / Mixed modes, dynamic follow-ups, and Web Speech API voice capture.
- [x] **Phase 6:** JavaScript Coding & Debugging Assessments (`Assessment`, `assessmentAiService`) with isolated Browser Web Worker test execution (`2000ms` timeout, restricted worker globals, zero server-side `eval`).
- [x] **Phase 7:** Explainable Evaluation Reports (`EvaluationReport`, `evaluationAiService`) with 5-dimension Radar Charts, source evidence snippets, and improvement plans.
- [x] **Phase 8:** Recruiter Portal — pipeline dashboard, applicant filtering, side-by-side comparison matrix, human report review, and rationale-enforced hiring decisions.

## Local Setup

### 1. Configure Backend (`server/.env`)
```bash
cd server
cp .env.example .env
```
Edit `server/.env` and set:
- `MONGO_URI` — Your **MongoDB Atlas** connection string (never commit `.env`)
- `JWT_SECRET` — A random string of at least 32 characters
- `GEMINI_API_KEY` — Your Google AI Studio Gemini API key (optional initially; AI services run clean deterministic fallbacks with clear notices until configured)

Start backend:
```bash
npm install
npm run dev
```

### 2. Configure Frontend (`client/.env`)
```bash
cd client
cp .env.example .env
npm install
npm run dev
```

### 3. Verify & Test
```bash
# Backend automated test suite (Phases 1-8)
cd server
npm test

# Frontend production bundle
cd client
npm run build
```

## Main REST Endpoints (`/api/v1`)

- `GET /health` — API, MongoDB Atlas, and Gemini configuration telemetry
- `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `PATCH /auth/password`
- `GET|PUT /candidate/profile`, `GET /candidate/dashboard`
- `POST /resumes/upload`, `GET /resumes`, `GET|DELETE /resumes/:id`, `PATCH /resumes/:id/activate`, `POST /resumes/:id/analyze`
- `GET|POST /jobs`, `GET|PATCH|DELETE /jobs/:id`
- `POST /applications/match-preview`, `POST /applications`, `GET /applications/my`, `GET /applications/job/:jobId`, `GET /applications/:id`, `PATCH /applications/:id/decision`
- `POST /interviews/start`, `GET /interviews`, `GET /interviews/:id`, `POST /interviews/:id/respond`, `POST /interviews/:id/complete`
- `POST /assessments/generate`, `GET /assessments`, `GET /assessments/:id`, `POST /assessments/:id/submit`
- `POST /reports/synthesize`, `GET /reports/my`, `GET /reports/:id`, `PATCH /reports/:id/review`, `POST /reports/compare`
