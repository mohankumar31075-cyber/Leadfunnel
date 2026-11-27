# LeadFunnel — Apollo-style Lead Search & CRM

A clean-room, Apollo.io-inspired prospecting platform built with **Next.js + Supabase**. Search people & companies, enrich contacts, save customer details to a CRM, and run outreach sequences.

> This is an original implementation inspired by Apollo's workflow — it does not copy Apollo's code, assets, or branding. Add your own `APOLLO_API_KEY` to pull live data from Apollo's API.

## Features

- **People Search** — filter by title, seniority, industry, company size, location (mirrors Apollo People Search)
- **Company Search** — browse organizations with tech stack, size, location
- **Contact Drawer** — full profile with email/phone reveal, LinkedIn, enrichment info
- **Saved Contacts (CRM)** — persist leads to Supabase Postgres
- **Sequences** — create outreach campaigns with email steps
- **Credits system** — deduct credits on reveal/enrichment (Apollo-style)
- **API layer** — Apollo-compatible endpoints with live → Supabase → mock fallback chain

## Quick Start

```bash
npm install
npm run dev        # http://localhost:3000 — works immediately on mock data
```

## Connect Supabase (customer details storage)

1. Create a project at [supabase.com](https://supabase.com)
2. Open **SQL Editor** → paste & run [`supabase/schema.sql`](./supabase/schema.sql)
3. Copy `.env.example` → `.env.local` and fill in your keys:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   ```
4. Restart `npm run dev` — data now persists in Postgres.

## Connect Apollo API (live data)

1. Go to [app.apollo.io](https://app.apollo.io) → Settings → Integrations → Apollo API → generate key
2. Add to `.env.local`: `APOLLO_API_KEY=your-key`
3. Restart — `/api/apollo/*` routes now proxy to Apollo's live API.

Without keys, the app runs on realistic mock data (Indian + global contacts) so you can demo instantly.

## How customer details are stored & fetched

```
Search UI ──GET──▶ /api/apollo/people/search ──┬─▶ Apollo API (if APOLLO_API_KEY)
                                                ├─▶ Supabase `contacts` (if configured)
                                                └─▶ Mock data (fallback)

Save button ──POST──▶ /api/contacts ──▶ Supabase `contacts` (upsert by apollo_id)

Contacts page ──GET──▶ /api/contacts ──▶ Supabase `contacts` (filter: status, q)

Reveal email ──POST──▶ /api/credits ──▶ deducts from `profiles.credits`
                                      + logs to `credit_transactions`
```

### Database tables (`supabase/schema.sql`)

| Table | Purpose |
|---|---|
| `profiles` | App users + credit balance |
| `companies` | Organizations (domain, industry, size, tech stack) |
| `contacts` | People/leads — name, title, email, phone, LinkedIn, company link, status, tags, raw enrichment JSON |
| `sequences` | Outreach campaigns + email steps |
| `sequence_enrollments` | Which contacts are in which sequence |
| `credit_transactions` | Audit log of credit usage |
| `api_keys` | Stored integration keys (encrypted) |

## API Reference

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/apollo/people/search` | People search (Apollo mirror) |
| GET | `/api/apollo/organizations/search` | Company search (Apollo mirror) |
| POST | `/api/apollo/people/match` | Person enrichment |
| POST | `/api/apollo/organizations/enrich` | Company enrichment |
| GET/POST | `/api/contacts` | Fetch / save customer details |
| GET/POST | `/api/companies` | Fetch / save companies |
| GET/POST | `/api/sequences` | Outreach sequences |
| GET/POST | `/api/credits` | Credit balance / deduction |

Full reference in-app at **Settings & APIs** (`/settings`).

## Deploy to Vercel

1. Push to GitHub
2. Import in [vercel.com](https://vercel.com) → add env vars from `.env.local`
3. Deploy — Next.js auto-configures.

## Tech Stack

Next.js 16 (App Router) · React 19 · Tailwind CSS 4 · Supabase (Postgres) · Lucide icons

## New in this update

### Auth (Apollo-style login)
- `/login` — email/password, magic link, Google OAuth, SSO placeholder (Supabase Auth)
- `/signup` — creates account + profile with 100 free credits (auto-trigger in `schema.sql`)
- `src/middleware.ts` — protects all routes when Supabase is configured; demo mode bypasses
- Demo mode: without Supabase keys, any email/password logs you in via localStorage

### CSV Export
- Search page → **Export CSV** (current results)
- Contacts table → select rows → **Export CSV** (selected only)
- Server API: `GET /api/export?type=contacts|companies&status=saved&q=...` → downloadable CSV

### Email Sequences Sending
- Sequences page → expand a sequence → **Enroll all saved contacts** → **Send step**
- `POST /api/sequences/enroll` — add contacts to a sequence
- `POST /api/sequences/send` — renders `{{first_name}}`/`{{company}}` per contact, advances steps, marks contacts `contacted`, logs to `email_logs`
- To send real emails: add `RESEND_API_KEY` and uncomment the Resend call in `src/app/api/sequences/send/route.ts`
