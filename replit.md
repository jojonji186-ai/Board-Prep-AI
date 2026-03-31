# Workspace

## Overview

BoardPrep AI — a medical board exam study companion for NCLEX and USMLE. pnpm workspace monorepo using TypeScript.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Auth**: express-session with bcryptjs password hashing
- **AI**: Anthropic Claude via Replit AI Integrations (AI_INTEGRATIONS_ANTHROPIC_BASE_URL + AI_INTEGRATIONS_ANTHROPIC_API_KEY)
- **Frontend**: React + Vite + TailwindCSS + React Query

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── boardprep/          # React + Vite frontend (served at /)
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts
├── pnpm-workspace.yaml     # pnpm workspace
├── tsconfig.base.json      # Shared TS options
├── tsconfig.json           # Root TS project references
└── package.json            # Root package with hoisted devDeps
```

## Key Features

- **NCLEX & USMLE sections** — separate hubs for each exam type
- **AI Flashcard Generator** — upload UWorld screenshot → AI extracts question/answer/explanation
- **Practice Questions** — adaptive difficulty (beginner/intermediate/advanced/expert), countdown timer, spaced repetition rating
- **Progress Dashboard** — accuracy %, study streak, topic breakdown, exam readiness bar
- **Spaced Repetition** — SM-2 algorithm: wrong cards appear more often, right cards less often
- **Adaptive Difficulty** — auto-adjusts difficulty based on user accuracy
- **Free/Pro tiers** — free: 20 flashcards/10 questions per day; Pro: unlimited

## Database Schema

- `users` — email, password_hash, isPro, daily usage counters
- `flashcards` — per-user cards with SM-2 spaced repetition fields
- `questions` — question bank (NCLEX/USMLE, 4 difficulty levels, text/image/audio types)
- `user_question_attempts` — tracks every answer for analytics/adaptive difficulty
- `study_sessions` — tracks daily study sessions for streak calculation

## API Routes

All routes under `/api`:
- `POST /auth/register` — create account
- `POST /auth/login` — login, sets session cookie
- `POST /auth/logout` — destroys session
- `GET /auth/me` — current user (resets daily counts if new day)
- `GET/POST /flashcards` — list/create flashcards
- `POST /flashcards/generate` — AI-powered flashcard from image
- `GET /flashcards/due` — cards due for spaced repetition review
- `POST /flashcards/:id/review` — SM-2 algorithm review rating (0-5)
- `GET /questions` — question bank with filters
- `GET /questions/adaptive` — questions adapted to user's performance level
- `POST /questions/:id/answer` — submit answer, records attempt
- `GET /progress` — dashboard stats
- `GET /progress/topics` — per-topic performance breakdown
- `GET /progress/activity` — study activity history and streaks
- `GET /progress/difficulty-level` — current adaptive difficulty per exam type
- `POST /progress/session` — record a study session

## Development

- `pnpm --filter @workspace/api-server run dev` — run the API server
- `pnpm --filter @workspace/boardprep run dev` — run the frontend
- `pnpm --filter @workspace/db run push` — push schema changes
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API client hooks

## Packages

- `@workspace/api-server` — Express 5 API server
- `@workspace/boardprep` — React + Vite frontend
- `@workspace/db` — Drizzle ORM schema + DB connection
- `@workspace/api-spec` — OpenAPI spec + Orval codegen
- `@workspace/api-zod` — Generated Zod schemas
- `@workspace/api-client-react` — Generated React Query hooks
