# MarketingManager v2 · NestJS + Vite

Production-ready foundation for the Indira IVF 5-agent lead funnel automation.

**Stack**
- **Backend**: NestJS 10 · Prisma 6 · Postgres 16 · Passport-JWT · Pino · Swagger · Helmet · class-validator
- **Frontend**: Vite 6 · React 19 · React Router 7 · TanStack Query · Zustand · Tailwind 3 · Recharts · Lucide

---

## Why this structure

| | Old (Next.js fullstack) | **New (NestJS + Vite)** |
|---|---|---|
| Dev cold start | 40s | **1-2s** |
| Per-route compile | 14-35s | **<200ms** |
| Backend architecture | Express routes | **NestJS modules + DI** |
| Frontend bundler | Webpack (Next) | **Vite (esbuild + native ESM)** |
| Auth | NextAuth | **Passport-JWT (cleaner)** |
| API docs | None | **Swagger at /docs (auto-generated)** |

---

## Project layout

```
mm-v2/
├── backend/              NestJS API server (port 3001)
│   ├── .env              ← THE ONLY .env in the project
│   ├── prisma/           schema.prisma + seed.ts
│   └── src/
│       ├── main.ts                bootstrap (CORS, Helmet, Pino, Swagger)
│       ├── app.module.ts          wires all modules
│       ├── prisma/                Prisma module (Global)
│       ├── connectors/            9 connector classes (Bland, Exotel, WA, etc.)
│       ├── auth/                  Passport-JWT + login/me
│       ├── leads/                 leads CRUD
│       ├── calls/                 calls + Agent 3 trigger with compliance gate
│       ├── appointments/          booking + state cascade
│       ├── messages/              Agent 5 dispatch
│       ├── campaigns/             read-only list
│       ├── research/              read-only list
│       ├── webhooks/              Exotel + Bland + WhatsApp receivers
│       ├── common/                filters, decorators
│       └── config/                env + validation + logger
│
└── frontend/             Vite + React SPA (port 3000)
    ├── .env.local        (just VITE_API_URL, optional in dev)
    ├── src/
    │   ├── main.tsx              QueryClient + BrowserRouter setup
    │   ├── App.tsx               route definitions + RequireAuth
    │   ├── components/           Sidebar, TopBar, AgentStrip, etc.
    │   ├── pages/                11 pages (Login + 10 app pages)
    │   ├── lib/
    │   │   ├── api.ts            fetch wrapper, Bearer token auto-injected
    │   │   ├── auth-store.ts     Zustand auth state (persists to localStorage)
    │   │   ├── mock-data.ts      fallback data for pages not yet wired
    │   │   └── utils.ts
    │   └── styles/globals.css    dark theme + Geist font
    └── vite.config.ts            with /api → :3001 proxy
```

---

## Quick start (3 terminals)

### Terminal 1 — Postgres

```bash
docker compose up -d postgres
```

### Terminal 2 — Backend

```bash
cd backend
cp .env.example .env
# edit .env: set JWT_SECRET (run `openssl rand -base64 32`)
npm install
npm run db:migrate
npm run db:seed
npm run start:dev
```

Expect: `🚀 MM backend listening on http://localhost:3001 (DRY_RUN=true)` in **~1-2 seconds**.

Visit http://localhost:3001/docs for the Swagger UI.

### Terminal 3 — Frontend

```bash
cd frontend
npm install
npm run dev
```

Expect: `VITE ready in <1s` → http://localhost:3000.

Open browser → log in `admin@indiraivf.in` / `changeme` → land on `/overview`.

---

## What works out of the box

- ✅ Login + JWT session
- ✅ All 9 navigation pages render (with mock data + real seeded backend data mixed)
- ✅ Backend: full CRUD for leads / calls / appointments / messages
- ✅ Backend: 3 webhook receivers (Exotel, Bland, WhatsApp)
- ✅ Backend: dry-run mode (all connectors log intent, no real API calls)
- ✅ Swagger API docs at `/docs`
- ✅ Compliance gates: consent · DNC · IST calling hours · 3 attempts/day · WA signature verify

## What needs wiring per page

Frontend pages currently render mock data (from `lib/mock-data.ts`). To wire to real backend data, replace the mock imports with TanStack Query hooks:

```tsx
// Before
import { leads } from "@/lib/mock-data";

// After
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

const { data } = useQuery({ queryKey: ["leads"], queryFn: () => api.listLeads() });
const leads = data?.leads || [];
```

Recommended wiring order: **Overview → Leads → Calls** as reference pattern. Others incrementally.

---

## Going live

Same phased plan as before — see PILOT-GUIDE in the previous deliverables. Foundation-first: the NestJS architecture means new building blocks (BullMQ workers, audit log middleware, RBAC, Sentry, etc.) plug into `app.module.ts` cleanly without refactoring.

---

Built for **Saurav · Indira IVF GenAI · marketing.manager**
