# Nimbus Watch 🌩️

A modular, conversational web search platform for aggregating and filtering information from multiple sources.

## Features

- **Multi-source aggregation** - Search across jobs, events, reviews, and housing from multiple platforms
- **Smart filtering** - Schema-driven filter system with 12+ filter types
- **Conversational AI** - Natural language search with context-aware refinement
- **Real-time analytics** - Visualize search trends and patterns

## Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, shadcn/ui, Zustand
- **Backend**: Express, TypeScript, Prisma, PostgreSQL
- **AI**: OpenAI GPT-4 (or local Ollama)

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm 8+
- PostgreSQL 14+

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd nimbus-watch

# Install dependencies
pnpm install

# Setup environment
cp packages/backend/.env.example packages/backend/.env
# Edit .env with your database credentials

# Setup database
cd packages/backend
pnpm db:push

# Start development servers
cd ../..
pnpm dev
```

### Project Structure

```
nimbus-watch/
├── packages/
│   ├── shared/          # Shared types, schemas, utilities
│   │   ├── src/
│   │   │   ├── types/   # TypeScript types
│   │   │   └── schemas/ # Filter schemas for each use case
│   │   └── package.json
│   ├── frontend/        # React application
│   │   ├── src/
│   │   │   ├── components/
│   │   │   ├── stores/
│   │   │   └── lib/
│   │   └── package.json
│   └── backend/         # Express API server
│       ├── src/
│       │   ├── api/
│       │   ├── agent/
│       │   └── analytics/
│       ├── prisma/
│       └── package.json
├── pnpm-workspace.yaml
└── tsconfig.base.json
```

## Use Cases

1. **Jobs** - Search across LinkedIn, Indeed, Glassdoor, StackOverflow
2. **Events** - Find events on Eventbrite, Meetup, Ticketmaster
3. **Reviews** - Aggregate reviews from Google, Yelp, TripAdvisor
4. **Housing** - Search Zillow, Apartments.com, Craigslist, Trulia

## Development

```bash
# Run all packages in development mode
pnpm dev

# Build all packages
pnpm build

# Type check all packages
pnpm typecheck
```

## API Endpoints

- `GET /api/health` - Health check
- `GET /api/search/schema/:useCaseId` - Get filter schema
- `POST /api/search/execute` - Execute search
- `POST /api/agent/conversation/start` - Start AI conversation
- `POST /api/agent/conversation/:id/message` - Send message

## License

MIT
