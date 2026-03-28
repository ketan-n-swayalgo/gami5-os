# GamifyOS

A white-label gamified campaign platform where merchants can create branded campaigns with various games.

## Quick Start

### Prerequisites

- Node.js 22.x LTS
- pnpm 9.x
- PostgreSQL 16
- Redis 7

### Setup

```bash
# Install dependencies
pnpm install

# Set up environment variables
cp apps/api/.env apps/api/.env.local
cp apps/editor/.env apps/editor/.env.local
cp apps/player/.env apps/player/.env.local

# Start database (Docker)
docker run --name gamifyos-pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=gamifyos -p 5432:5432 -d postgres:16
docker run --name gamifyos-redis -p 6379:6379 -d redis:7

# Run migrations
cd apps/api
pnpm prisma migrate dev --name init
pnpm prisma generate

# Start development
pnpm dev
```

### Apps

| App | URL |
|-----|-----|
| Editor | http://localhost:5173 |
| Player | http://localhost:5174 |
| API | http://localhost:3001 |
| API Docs | http://localhost:3001/docs |

## Project Structure

```
gamifyos/
├── apps/
│   ├── editor/     # Campaign editor (merchant-facing)
│   ├── player/     # Campaign player (public embed)
│   └── api/        # Backend API (Fastify)
├── packages/
│   ├── types/      # Shared TypeScript types + Zod schemas
│   ├── game-sdk/   # GameModule contract + SDK utilities
│   └── ui/         # Shared React component library
├── turbo.json
└── pnpm-workspace.yaml
```

## Available Commands

```bash
pnpm dev        # Start all apps in parallel
pnpm build      # Build all packages and apps
pnpm lint       # Lint everything
pnpm typecheck  # TypeScript type checking
pnpm test       # Run all tests
```

## Documentation

See the `context/` folder for detailed specifications:

- [00-MASTER.md](context/00-MASTER.md) - Start here
- [01-PROJECT-OVERVIEW.md](context/01-PROJECT-OVERVIEW.md) - Product overview
- [02-TECH-STACK.md](context/02-TECH-STACK.md) - Tech stack & versions
- [03-REPO-STRUCTURE.md](context/03-REPO-STRUCTURE.md) - Repository structure
- [04-DATA-SCHEMAS.md](context/04-DATA-SCHEMAS.md) - Data schemas
- [05-GAME-SDK-CONTRACT.md](context/05-GAME-SDK-CONTRACT.md) - Game SDK contract
