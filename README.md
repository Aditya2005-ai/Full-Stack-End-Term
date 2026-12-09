# GitFolio Studio — GitHub → Portfolio & ATS Resume Generator

> Paste any GitHub profile URL or username. Get a luxury, multi-page live portfolio website and an ATS-friendly one-page resume PDF in seconds — written, scored, and kept in sync automatically.

---

## Live Links & Submission Deliverables

* **GitHub Repository:** <https://github.com/Aditya2005-ai/Full-Stack-End-Term>
* **Demo Video (Google Drive):** [Watch Full End-to-End Walkthrough](https://drive.google.com/file/d/14750seJRvMo2_kZU4gTuuwIeQG8W8OCm/view?usp=sharing)
* **Frontend (Local / Live):** `http://localhost:3000`
* **Backend API (Local / Live):** `http://localhost:8000/api/v1`

---

## Problem Statement & Our Solution

### The Problem
Developers rarely keep their portfolios and resumes updated because manual formatting takes hours. Meanwhile, naive GitHub-to-portfolio tools fetch every repository's README and language stats sequentially, burning through GitHub's strict API rate limits (`60 req/hr` unauthenticated, `5,000 req/hr` authenticated) after just a couple of users, and overwriting manual user edits whenever data is refreshed.

### Our Solution
**GitFolio Studio** solves this with a **Two-Layer Persistence & Rate-Limit Shielded Architecture**:
1. **Single-Door GitHub Gateway (`github.service.js`):** Every GitHub REST/GraphQL request passes through one centralized gateway that checks MongoDB 24-hour TTL `snapshots` first (making **0 GitHub API calls** on repeat generations), sends stored `ETag` headers (`If-None-Match` → `304 Not Modified`) during syncs, and tracks remaining rate-limit quotas (`x-ratelimit-remaining`).
2. **Pre-Score Filtering & Deterministic Project Ranking (`score.service.js`):** Forks, archived, and empty repos are excluded. All remaining repos are scored out of 100 based on stars, commit recency, README quality, live homepage URLs, and topics—fetching READMEs only for the top candidates.
3. **Repo-to-ATS Readiness Engine & 1-Page PDF:** Calculates a real-time **0–100 ATS Readiness Score** across 4 recruiter axes (Action Verbs & Impact, Tech Keyword Density, Live Demo Links, Commit Recency) and exports a single-column, zero-table, selectable-text 1-Page ATS Resume PDF.
4. **Resilient AI Content Pipeline (`ai.service.js`):** Trims and sanitizes raw Markdown/HTML from READMEs, generates structured JSON descriptions and tags validated via **Zod**, and falls back deterministically if the LLM quota is exhausted so generation never fails.
5. **Non-Destructive 3-Way Sync (`sync.service.js`):** User edits in the `portfolios` collection carry field-level `isEdited: true` flags, ensuring manual changes are never overwritten during subsequent GitHub syncs.

---

## System Architecture

```text
[Next.js 15 Client (SSR /u/:slug, Split Studio, 1-Page ATS PDF)]
        │  REST (Zod Validated) + SSE Live Telemetry Stream
        ▼
[Express API Gateway (Helmet, CORS, Rate-Limit, JWT/RBAC)]
   ├──► [GitHub Gateway (Octokit + ETag 304 + Quota Logger)] ──► GitHub API
   ├──► [AI & ATS Engine (Zod JSON + Fallback Scorer)]       ──► LLM API
   └──► [MongoDB Atlas (Users, Snapshots TTL, Portfolios, Events)]
```

---

## Tech Stack

* **Frontend (`client/`):** Next.js 15 (App Router, TypeScript), Tailwind CSS, Framer Motion, Three.js (`@react-three/fiber`), `dnd-kit`, Recharts, `@react-pdf/renderer`, `react-hook-form` + Zod
* **Backend (`server/`):** Node.js, Express.js, Mongoose (MongoDB Atlas), Octokit (`@octokit/rest` & `@octokit/graphql`), Helmet, `express-rate-limit`, Zod
* **AI & Document Engine:** Groq / Gemini LLM API (JSON Mode + Deterministic README Fallback), Single-Column ATS Resume PDF Generator

---

## Features Implemented

* [x] **AUTH-1 & AUTH-2:** JWT Authentication (Signup/Login/Logout), Role-Based Access Control (`CREATOR` & `ADMIN`), Encrypted GitHub Tokens (AES-256-GCM), and GitHub OAuth flow.
* [x] **GEN-1 & GEN-2:** Real-time GitHub profile URL/username parser, paginated repositories, languages, and README ingestion with live Server-Sent Events (SSE) step-by-step progress telemetry.
* [x] **GEN-3 & Repo-to-ATS Engine:** Deterministic 100-point Project Ranking Algorithm + Dynamic Repo-to-ATS Readiness Score (0–100) with 1-click AI optimizations.
* [x] **GEN-4:** Structured JSON AI description & tag generation validated with Zod, with automatic retry and clean README sanitization fallback.
* [x] **CACHE-1 & CACHE-2:** MongoDB 24-hour TTL `Snapshot` caching + Conditional `ETag` (`If-None-Match` → `304 Not Modified`) & live API quota tracking.
* [x] **ED-1 & ED-2:** Split-screen Studio Editor with `dnd-kit` drag-and-drop project reordering, custom project creation, Experience/Education/Skills editor, and dual live preview (`ATS Resume Only` vs `Portfolio + Resume`).
* [x] **TPL-1 & TPL-2:** Distinct multi-page luxury portfolio templates (*Étoffe Atelier*, *Odaline Runway*, *Aerie Contour*, *Monolith Bento*, *Terminal OS*, *Swiss Monograph*) with theme & accent controls.
* [x] **PUB-1 & PUB-2:** Server-Side Rendered public portfolio at `/u/:slug` with dynamic Open Graph meta tags and strict `404` on unpublished/taken-down slugs.
* [x] **PDF-1:** Single-column, zero-table, selectable-text 1-Page ATS Resume PDF at `/u/:slug/resume.pdf`.
* [x] **SYNC-1:** Non-destructive 3-way GitHub Sync with field-level `isEdited` protection and mutex concurrency lock (`409 SYNC_IN_PROGRESS`).
* [x] **AN-1 & ADM-1:** Privacy-first visitor analytics (hashed IP+UA+date) and Admin Control Center with GitHub quota chart, generation logs, and portfolio moderation/takedown.

---

## How to Run Locally (Step-by-Step)

### 1. Clone the Repository
```bash
git clone https://github.com/Aditya2005-ai/Full-Stack-End-Term.git
cd Full-Stack-End-Term
```

### 2. Start Backend (`server/`)
```bash
cd server
npm install
cp .env.example .env
# Add MONGO_URI, JWT_SECRET, GITHUB_APP_TOKEN, and AI_API_KEY in .env
npm run seed
npm run dev
```
The backend API server runs on `http://localhost:8000`.

### 3. Start Frontend (`client/`)
```bash
cd ../client
npm install
cp .env.example .env.local
# Ensure NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
npm run dev
```
Open `http://localhost:3000` in your browser, paste any GitHub profile URL (e.g., `https://github.com/torvalds`), and generate your ATS Resume and Portfolio.

---

## Test Credentials

* **Admin Role:** `admin@demo.com` / `Admin@123`
* **Creator Role:** `creator@demo.com` / `Creator@123`

---

## API Documentation

Base URL: `/api/v1`

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` & `/auth/login` | Public | Email/password registration & JWT login |
| `GET` | `/auth/github` & `/callback` | Public | GitHub OAuth flow |
| `POST` | `/generations` | Creator | Start portfolio & ATS resume generation job |
| `GET` | `/generations/:jobId/stream` | Creator | Real-time SSE progress stream |
| `POST` | `/preview` | Public | Rate-limited unsaved preview for any GitHub URL |
| `GET` / `PATCH` | `/portfolios/me` | Creator | Fetch or update editable portfolio & resume fields |
| `POST` | `/portfolios/me/sync` | Creator | Non-destructive GitHub re-sync (10-min cooldown) |
| `POST` | `/portfolios/me/publish` | Creator | Publish portfolio to `/u/:slug` |
| `GET` | `/public/portfolios/:slug` | Public | Fetch published portfolio data (`404` if unpublished) |
| `GET` | `/admin/stats` & `/admin/quota` | Admin | Platform KPIs & GitHub API quota telemetry |
| `PATCH` | `/admin/portfolios/:id` | Admin | Moderate / take down abusive portfolios |

---

## Known Limitations

* Private GitHub repositories are out of scope; only public repositories and profile metadata are ingested.
* GitHub Contribution Heatmap requires a valid `GITHUB_APP_TOKEN` or user OAuth token for GitHub GraphQL API access.

---
*Disclaimer: Portfolios and resumes are generated from public GitHub data.*