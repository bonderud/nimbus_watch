# Web Information Gathering Application - Overview

## Vision Statement

Build a **modular, conversational web search platform** that combines:
- **E-commerce-style filtering** (like shopping for furniture)
- **Conversational AI interface** (like ChatGPT)
- **Multi-source web scraping** (aggregating data others miss)
- **Analytics & insights** (understanding patterns in results)

The goal:  Find better jobs, events, reviews, and more by searching smarter—not harder.

---

## Core Problems We're Solving

| Problem | Traditional Solution | Our Solution |
|---------|---------------------|--------------|
| Same job postings as everyone else | Use major job boards | Monitor company career pages directly + freshness scoring |
| Events aren't recent or relevant | Check Eventbrite/Meetup | Aggregate multiple niche sources + "hidden gem" scoring |
| Filters are too limited | Accept platform limitations | 20+ filters per use case, natural language input |
| Too much noise, not enough signal | Manual scrolling | AI-powered deduplication + relevance ranking |
| Can't save complex searches | Bookmark pages | Save full filter configurations + alerts |
| No competitive intelligence | Guess at competition | Estimate application volumes, posting exposure |

---

## User Experience Flow

```
┌─────────────────────────────────────────────────────────────────────┐
│                              APP LAYOUT                              │
├─────────────┬───────────────────────────────────────────────────────┤
│             │                                                        │
│  SIDEBAR    │                    MAIN CONTENT                        │
│             │  ┌─────────────────────────────────────────────────┐  │
│  • Jobs     │  │                 CHAT PANEL                       │  │
│  • Events   │  │  🤖:  "What are you looking for today?"           │  │
│  • Reviews  │  │  👤: "Remote senior engineer jobs, 150k+..."     │  │
│  • Housing  │  │  🤖: "I've set up your filters. Ready?"          │  │
│             │  └─────────────────────────────────────────────────┘  │
│  ─────────  │                                                        │
│  Saved      │  ┌─────────────────────────────────────────────────┐  │
│  Searches   │  │              DYNAMIC FILTER PANEL                │  │
│             │  │  [Keywords    ] [Location     ] [Salary Range]   │  │
│  • Sr Eng   │  │  [Company Size] [Posted Date  ] [Remote Pref ]   │  │
│  • Weekend  │  │  [+ Advanced Filters] [+ Data Sources]           │  │
│    Events   │  │                    [🔍 Search]                   │  │
│             │  └─────────────────────────────────────────────────┘  │
│             │                                                        │
│             │  ┌─────────────────────────────────────────────────┐  │
│             │  │               RESULTS PANEL                      │  │
│             │  │  📊 47 results • 12 fresh today • Avg $165k      │  │
│             │  │  ┌─────────────────────────────────────────┐    │  │
│             │  │  │ 🟢 FRESH • Senior Engineer @ Stripe     │    │  │
│             │  │  │ SF (Remote OK) • $180-220k • ⭐ 4.2      │    │  │
│             │  │  └─────────────────────────────────────────┘    │  │
│             │  │  ┌─────────────────────────────────────────┐    │  │
│             │  │  │ 🟢 FRESH • Staff Engineer @ Figma       │    │  │
│             │  │  └─────────────────────────────────────────┘    │  │
│             │  └─────────────────────────────────────────────────┘  │
└─────────────┴───────────────────────────────────────────────────────┘
```

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                           FRONTEND                                   │
│  React + TypeScript + Tailwind + shadcn/ui                          │
│                                                                      │
│  ┌──────────────┐  ┌──────────────┐  ┌────────────────────────────┐ │
│  │ Chat Panel   │  │ Filter Panel │  │ Results Panel + Analytics  │ │
│  │ (conversation│  │ (dynamic,    │  │ (cards, charts, insights)  │ │
│  │  with agent) │  │  schema-     │  │                            │ │
│  │              │  │  driven)     │  │                            │ │
│  └──────┬───────┘  └──────┬───────┘  └─────────────┬──────────────┘ │
│         │                 │                        │                 │
│         └─────────────────┼────────────────────────┘                 │
│                           │                                          │
│                    ┌──────▼──────┐                                   │
│                    │ Zustand     │  (Filter state, results, chat)    │
│                    │ State Store │                                   │
│                    └──────┬──────┘                                   │
└───────────────────────────┼──────────────────────────────────────────┘
                            │ REST API + WebSockets
                            │
┌───────────────────────────┼──────────────────────────────────────────┐
│                        BACKEND                                        │
│  Node.js + TypeScript + Express/tRPC + PostgreSQL                    │
│                           │                                          │
│  ┌────────────────────────▼────────────────────────────────────────┐ │
│  │                 CONVERSATIONAL AGENT                             │ │
│  │  • Intent classification (what does user want?)                  │ │
│  │  • Filter extraction (natural language → filter values)          │ │
│  │  • Response generation (explain results, suggest refinements)    │ │
│  │  • OpenAI GPT-4 / Claude / Local LLM (Ollama)                   │ │
│  └────────────────────────┬────────────────────────────────────────┘ │
│                           │                                          │
│  ┌────────────────────────▼────────────────────────────────────────┐ │
│  │                 USE CASE REGISTRY                                │ │
│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐               │ │
│  │  │  Jobs   │ │ Events  │ │ Reviews │ │ Housing │  ...  more      │ │
│  │  │ Schema  │ │ Schema  │ │ Schema  │ │ Schema  │               │ │
│  │  └─────────┘ └─────────┘ └─────────┘ └─────────┘               │ │
│  └────────────────────────┬────────────────────────────────────────┘ │
│                           │                                          │
│  ┌────────────────────────▼────────────────────────────────────────┐ │
│  │                 SEARCH ORCHESTRATOR                              │ │
│  │  • Translates filters → source-specific queries                  │ │
│  │  • Dispatches to appropriate scrapers/APIs                       │ │
│  │  • Aggregates, deduplicates, ranks results                      │ │
│  │  • Caches results, manages rate limiting                        │ │
│  └────────────────────────┬────────────────────────────────────────┘ │
│                           │                                          │
│  ┌────────────────────────▼────────────────────────────────────────┐ │
│  │                 DATA SOURCE ADAPTERS                             │ │
│  │                                                                  │ │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐               │ │
│  │  │ API Adapter │ │  Scraper    │ │ RSS/Feed    │               │ │
│  │  │ (Indeed,    │ │  Adapter    │ │ Adapter     │               │ │
│  │  │ Eventbrite) │ │ (Playwright)│ │             │               │ │
│  │  └─────────────┘ └─────────────┘ └─────────────┘               │ │
│  │                                                                  │ │
│  │  Sources:  LinkedIn, Indeed, Glassdoor, Company Sites,           │ │
│  │  Eventbrite, Meetup, Yelp, Google Places, Zillow, etc.         │ │
│  └──────────────────────────────────────────────────────────────────┘ │
│                                                                       │
│  ┌──────────────────────────────────────────────────────────────────┐ │
│  │                 ANALYTICS ENGINE                                  │ │
│  │  • Aggregate statistics across results                           │ │
│  │  • Trend detection (salary trends, posting velocity)            │ │
│  │  • Competition scoring                                           │ │
│  │  • Personalized insights                                         │ │
│  └──────────────────────────────────────────────────────────────────┘ │
└───────────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌───────────────────────────────────────────────────────────────────────┐
│                         DATABASE                                       │
│  PostgreSQL + Redis                                                    │
│                                                                        │
│  • search_results:  Normalized results from all sources                │
│  • user_interactions: Clicks, saves, hides for learning              │
│  • saved_searches: User's saved filter configurations                 │
│  • analytics_cache: Pre-computed statistics                          │
│  • source_health: Tracking source reliability/freshness              │
└───────────────────────────────────────────────────────────────────────┘
```

---

## Use Cases Supported

### 1. 💼 Job Search
Find jobs before the competition.  Monitor company career pages directly, verify actual post dates, estimate competition levels.

### 2. 🎉 Local Events  
Discover things to do.  Aggregate from Eventbrite, Meetup, venue sites, local publications.  Find "hidden gems" that aren't over-promoted.

### 3. ⭐ Reviews & Recommendations
Find the best restaurants, services, etc. Aggregate reviews from multiple sources, analyze recent sentiment trends, filter by specific aspects (food quality vs service).

### 4. 🏠 Housing Search
Find apartments and homes. Aggregate from Zillow, Apartments.com, Craigslist, Facebook Marketplace.  Detect new listings early.

### 5. 🛒 Deal/Product Search (Future)
Find deals on specific products across retailers. Price tracking, availability alerts. 

### 6. 📰 News/Research (Future)
Monitor topics across news sources, blogs, social media. Research aggregation.

---

## Tech Stack

| Layer | Technology | Why |
|-------|------------|-----|
| **Frontend** | React 18 + TypeScript | Industry standard, great ecosystem |
| **Styling** | Tailwind CSS + shadcn/ui | Rapid development, beautiful components |
| **State** | Zustand | Simpler than Redux, great TypeScript support |
| **Charts** | Recharts or Victory | React-native charting |
| **Backend** | Node. js + TypeScript | Share types with frontend |
| **API** | tRPC or Express | Type-safe API (tRPC) or flexibility (Express) |
| **Database** | PostgreSQL + Prisma | Robust, full-text search, great ORM |
| **Cache** | Redis | Fast caching, rate limiting |
| **Queue** | BullMQ | Background job processing for scraping |
| **Scraping** | Playwright | Handles JavaScript-heavy sites |
| **LLM** | OpenAI GPT-4 / Claude | Conversational agent |
| **Local LLM** | Ollama (optional) | Privacy, cost savings |

---

## Implementation Phases

### Phase 1: Foundation (Week 1-2)
- [ ] Project setup (monorepo with frontend + backend)
- [ ] Core type definitions (FilterSchema, ActiveFilters, etc.)
- [ ] Dynamic filter renderer component
- [ ] Basic chat interface
- [ ] ONE complete use case (Events recommended)

### Phase 2: Intelligence (Week 2-3)
- [ ] LLM agent integration
- [ ] Natural language → filter extraction
- [ ] Conversation management
- [ ] Basic search orchestration

### Phase 3: Data Collection (Week 3-4)
- [ ] Scraper framework with adapter pattern
- [ ] 2-3 data sources per use case
- [ ] Deduplication engine
- [ ] Freshness scoring

### Phase 4: Analytics (Week 4-5)
- [ ] Results statistics engine
- [ ] Visualization components
- [ ] Insights generation
- [ ] Dashboard views

### Phase 5: Polish & Scale (Week 5+)
- [ ] Remaining use cases
- [ ] Saved searches & alerts
- [ ] User preference learning
- [ ] Performance optimization
- [ ] Mobile responsive design

---

## File Organization

```
web-search-app/
├── docs/                          # Documentation (you are here)
│   ├── 00-OVERVIEW.md
│   ├── 01-ARCHITECTURE.md
│   ├── 02-FILTER-SYSTEM.md
│   ├── 03-AGENT-SYSTEM.md
│   ├── 04-ANALYTICS.md
│   ├── REFERENCE-CARD.md
│   └── SESSION-TEMPLATE.md
│
├── packages/
│   ├── shared/                    # Shared types and utilities
│   │   ├── src/
│   │   │   ├── types/
│   │   │   │   ├── filters.ts
│   │   │   │   ├── results.ts
│   │   │   │   ├── agent.ts
│   │   │   │   └── analytics.ts
│   │   │   └── schemas/
│   │   │       ├── index.ts
│   │   │       ├── jobs.schema.ts
│   │   │       ├── events.schema.ts
│   │   │       ├── reviews.schema.ts
│   │   │       └── housing.schema.ts
│   │   └── package.json
│   │
│   ├── frontend/                  # React application
│   │   ├── src/
│   │   │   ├── components/
│   │   │   │   ├── chat/
│   │   │   │   ├── filters/
│   │   │   │   ├── results/
│   │   │   │   └── analytics/
│   │   │   ├── stores/
│   │   │   ├── hooks/
│   │   │   ├── pages/
│   │   │   └── App.tsx
│   │   └── package.json
│   │
│   └── backend/                   # Node. js API
│       ├── src/
│       │   ├── agent/
│       │   ├── scrapers/
│       │   ├── search/
│       │   ├── analytics/
│       │   └── api/
│       └── package.json
│
├── package.json                   # Monorepo root
├── pnpm-workspace.yaml
└── tsconfig.base.json
```