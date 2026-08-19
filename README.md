# NexAOS – AI MicroServices SaaS Platform

A Turborepo-based monorepo containing the NexAOS backend API service and the Next.js web frontend.

## Project Structure

```
.
├── apps/
│   └── web/          # Next.js frontend
├── services/
│   └── api/          # Unified API Gateway (Express / TypeScript)
├── packages/         # Shared internal packages
├── turbo.json
└── pnpm-workspace.yaml
```

## Prerequisites

Make sure the following are installed on your machine:

| Tool | Version |
|------|---------|
| [Node.js](https://nodejs.org/) | ≥ 20 |
| [pnpm](https://pnpm.io/) | 9.x (`npm i -g pnpm@9`) |
| [PostgreSQL](https://www.postgresql.org/) | ≥ 15 |
| [Redis](https://redis.io/) | ≥ 7 |
| [MinIO](https://min.io/) *(optional)* | latest |

> **Tip:** On Windows, Redis can be run via [Memurai](https://www.memurai.com/) or WSL. PostgreSQL and MinIO have native Windows installers.

---

## Getting Started

### 1. Clone the repository

```sh
git clone <repo-url>
cd AI-MicroServices-Saas-Products
```

### 2. Install dependencies

```sh
pnpm install
```

### 3. Configure environment variables

```sh
cp .env.example .env
```

Open `.env` and fill in the required secrets (database credentials, API keys, etc.).

For the Next.js frontend, also create `apps/web/.env.local`:

```sh
cp apps/web/.env.local.example apps/web/.env.local  # if the template exists
# or manually copy the NEXT_PUBLIC_* values from .env
```

### 4. Set up the database

Make sure PostgreSQL is running locally, then run migrations from the API service:

```sh
pnpm --filter @nexaos/api run db:migrate
```

### 5. Start all services (development)

```sh
pnpm dev
```

This starts all apps and services in parallel via Turborepo:

| Service | URL |
|---------|-----|
| Web frontend | http://localhost:3000 |
| API Gateway  | http://localhost:4000 |

### 6. Start a single service

```sh
# API only
pnpm dev:api

# Web only
pnpm --filter @nexaos/web dev
```

---

## Available Scripts

| Script | Description |
|--------|-------------|
| `pnpm dev` | Start all apps & services in development mode |
| `pnpm dev:api` | Start only the API gateway |
| `pnpm build` | Build all apps & packages |
| `pnpm build:api` | Build only the API gateway |
| `pnpm lint` | Lint all packages |

---

## Build for Production

```sh
pnpm build
```

To run the built API:

```sh
cd services/api
node dist/index.js
```

To run the built Next.js app:

```sh
cd apps/web
pnpm start
```

---

## Environment Variables

All required variables are documented in [`.env.example`](.env.example). Key sections:

- **Global / Frontend** – ports, API URL, JWT secret
- **Microservices** – internal service URLs & ports
- **PostgreSQL** – `DATABASE_URL`
- **Redis** – `REDIS_URL`
- **MinIO** – object storage endpoint/credentials
- **Firebase** – web client & admin SDK config
- **Groq AI** – LLM integration key
- **Mail / SMTP** – outbound email config
- **Google / Telegram** – OAuth & bot integrations

---

## Useful Links

- [Turborepo Docs](https://turborepo.dev/docs)
- [Next.js Docs](https://nextjs.org/docs)
- [pnpm Workspaces](https://pnpm.io/workspaces)
- [Turbo Remote Caching](https://turborepo.dev/docs/core-concepts/remote-caching)
