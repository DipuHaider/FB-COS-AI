# FB-COS — AI-Powered Facebook Content Operating System

An end-to-end system for managing 40+ Facebook pages using Claude AI. Generates 30-day content calendars, viral captions, and image prompts — with a team dashboard for review and approval before posts go live.

---

## Architecture

```
FB-COS-AI/
├── fb-cos-backend/      Node.js + Express API (Claude AI · Meta Graph API · Supabase)
├── fb-cos-dashboard/    Next.js 14 team dashboard (Calendar · Review · Analytics)
└── database/
    └── migrations/      PostgreSQL schema (run in Supabase SQL Editor)
```

## Tech Stack

| Layer | Tool |
|-------|------|
| AI | Claude API (`claude-opus-5`) |
| Backend | Node.js 20+ · Express 5 · TypeScript 7 |
| Frontend | Next.js 16 (App Router) · React 19 · Tailwind CSS 4 |
| Database | Supabase (PostgreSQL) |
| Automation | n8n (self-hosted Docker) |
| Scheduling | Meta Graph API v19 |
| Deployment | Vercel (FE) · Railway (BE) · DigitalOcean (n8n) |

---

## Quick Start

### 1. Database
Run `database/migrations/001_initial.sql` in your [Supabase SQL Editor](https://supabase.com/dashboard/project/_/sql).

### 2. Backend
```bash
cd fb-cos-backend
cp .env.example .env        # fill in your API keys
npm install
npm run dev                 # http://localhost:3001
```

**Required env vars:**
```
ANTHROPIC_API_KEY=sk-ant-...
SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...
META_APP_ID=...
META_APP_SECRET=...
```

### 3. Frontend
```bash
cd fb-cos-dashboard
cp .env.local.example .env.local    # set API URL
npm install
npm run dev                          # http://localhost:3000
```

**Required env vars:**
```
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/pages` | List all Facebook pages |
| `POST` | `/api/pages` | Add a new page |
| `POST` | `/api/ai/niche-research` | Claude: audience + content pillar research |
| `POST` | `/api/ai/generate-plan` | Claude: 30-day content calendar |
| `POST` | `/api/ai/generate-caption` | Claude: regenerate caption for a post |
| `POST` | `/api/ai/generate-image-prompt` | Claude: cinematic image prompt |
| `GET` | `/api/content` | List calendar entries (filterable) |
| `PATCH` | `/api/content/:id` | Update entry (approve, edit, etc.) |
| `POST` | `/api/scheduler/post/:id` | Push approved post to Facebook |
| `GET` | `/api/analytics/:page_id` | Pull Meta Insights + store in DB |

---

## Content Pillar Distribution

| Type | % | Example |
|------|---|---------|
| Educational | 40% | "5 ways to style a linen shirt" |
| Emotional | 20% | "Your outfit tells your story" |
| Entertainment | 15% | "Rate these combos 1–10" |
| Authority | 10% | "Why we use local fabric suppliers" |
| Engagement | 10% | "Which colorway should we drop next?" |
| Promotional | 5% | "Limited drop this Friday" |

---

## Caption Formula

Every AI-generated caption follows: **HOOK → PROBLEM → STORY → VALUE → CTA**

---

## Pilot → Scale

1. Start with **JDV** (clothing brand) as the pilot page
2. Add page in `/pages` dashboard with Facebook Page ID + access token
3. Run Niche Research → Generate 30-Day Plan → Review & Approve → Schedule
4. Validate the full loop, then add remaining 40+ pages

---

## Roadmap

- [x] Phase 3 — Backend API (Claude + Meta + Supabase)
- [x] Phase 5 — Next.js Dashboard
- [ ] Phase 4 — n8n automation workflows
- [ ] Phase 6 — Image generation (Ideogram API)
- [ ] Phase 7 — JDV pilot test
- [ ] Phase 8 — Scale to 40+ pages
- [ ] Phase 9 — Production deployment (Vercel + Railway)
