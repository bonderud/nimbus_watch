# Project Setup Guide

This guide walks through setting up the complete project from scratch.

---

## Prerequisites

- Node.js 18+ 
- pnpm 8+ (`npm install -g pnpm`)
- PostgreSQL 14+ (or use Docker)
- Redis (optional, for caching)
- OpenAI API key (or Ollama for local LLM)

---

## Step 1: Initialize Monorepo

```bash
# Create project directory
mkdir web-search-app
cd web-search-app

# Initialize pnpm workspace
pnpm init

# Create workspace configuration
cat > pnpm-workspace.yaml << 'EOF'
packages:
  - 'packages/*'
EOF

# Create package directories
mkdir -p packages/shared/src
mkdir -p packages/frontend/src
mkdir -p packages/backend/src

# Create root tsconfig
cat > tsconfig.base.json << 'EOF'
{
  "compilerOptions":  {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "esModuleInterop": true,
    "strict": true,
    "skipLibCheck": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noUncheckedIndexedAccess":  true,
    "noImplicitOverride": true
  }
}
EOF

# Update root package.json
cat > package.json << 'EOF'
{
  "name": "web-search-app",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "pnpm -r --parallel dev",
    "build": "pnpm -r build",
    "lint": "pnpm -r lint",
    "typecheck": "pnpm -r typecheck"
  },
  "devDependencies": {
    "typescript": "^5.3.0"
  }
}
EOF
```

---

## Step 2: Setup Shared Package

```bash
cd packages/shared

# Initialize package
cat > package.json << 'EOF'
{
  "name": "@web-search/shared",
  "version": "1.0.0",
  "main": "./dist/index.js",
  "types": "./dist/index. d.ts",
  "exports": {
    ". ": {
      "import": "./dist/index.js",
      "types": "./dist/index.d. ts"
    },
    "./schemas": {
      "import": "./dist/schemas/index.js",
      "types": "./dist/schemas/index.d.ts"
    }
  },
  "scripts": {
    "build": "tsc",
    "dev": "tsc --watch",
    "typecheck": "tsc --noEmit"
  },
  "devDependencies": {
    "typescript": "^5.3.0"
  }
}
EOF

# Create tsconfig
cat > tsconfig.json << 'EOF'
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include":  ["src/**/*"]
}
EOF

# Create directory structure
mkdir -p src/types
mkdir -p src/schemas

cd ../..
```

---

## Step 3: Setup Frontend Package

```bash
cd packages/frontend

# Create with Vite
pnpm create vite .  --template react-ts

# Install dependencies
pnpm add zustand @tanstack/react-query
pnpm add recharts
pnpm add lucide-react
pnpm add clsx tailwind-merge
pnpm add -D tailwindcss postcss autoprefixer
pnpm add -D @types/node

# Initialize Tailwind
pnpm tailwindcss init -p

# Update package.json name
# Edit package.json to set "name":  "@web-search/frontend"

# Add shared package as dependency
pnpm add @web-search/shared --workspace

cd ../..
```

### Configure Tailwind

```javascript
// packages/frontend/tailwind.config. js
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground:  "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground:  "hsl(var(--accent-foreground))",
        },
      },
    },
  },
  plugins: [],
}
```

### Add shadcn/ui

```bash
cd packages/frontend

# Initialize shadcn
pnpm dlx shadcn-ui@latest init

# Add components you'll need
pnpm dlx shadcn-ui@latest add button
pnpm dlx shadcn-ui@latest add input
pnpm dlx shadcn-ui@latest add select
pnpm dlx shadcn-ui@latest add checkbox
pnpm dlx shadcn-ui@latest add slider
pnpm dlx shadcn-ui@latest add badge
pnpm dlx shadcn-ui@latest add card
pnpm dlx shadcn-ui@latest add dialog
pnpm dlx shadcn-ui@latest add dropdown-menu
pnpm dlx shadcn-ui@latest add popover
pnpm dlx shadcn-ui@latest add calendar
pnpm dlx shadcn-ui@latest add command
pnpm dlx shadcn-ui@latest add scroll-area
pnpm dlx shadcn-ui@latest add separator
pnpm dlx shadcn-ui@latest add tabs
pnpm dlx shadcn-ui@latest add tooltip

cd ../..
```

---

## Step 4: Setup Backend Package

```bash
cd packages/backend

# Initialize package
cat > package.json << 'EOF'
{
  "name":  "@web-search/backend",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build":  "tsc",
    "start": "node dist/index.js",
    "typecheck": "tsc --noEmit"
  }
}
EOF

# Install dependencies
pnpm add express cors
pnpm add openai
pnpm add playwright
pnpm add cheerio
pnpm add bullmq ioredis
pnpm add zod
pnpm add -D @types/express @types/cors
pnpm add -D tsx typescript
pnpm add @web-search/shared --workspace

# Create tsconfig
cat > tsconfig.json << 'EOF'
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src/**/*"]
}
EOF

# Create directory structure
mkdir -p src/agent
mkdir -p src/search
mkdir -p src/scrapers
mkdir -p src/analytics
mkdir -p src/api

cd ../..
```

---

## Step 5: Setup Database (Optional)

```bash
cd packages/backend

# Add Prisma
pnpm add prisma @prisma/client
pnpm prisma init

# This creates prisma/schema.prisma - edit it with the schema from 01-ARCHITECTURE.md
```

### Prisma Schema

```prisma
// packages/backend/prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model SearchResult {
  id                 String   @id @default(uuid())
  useCase            String   @map("use_case")
  sourceName         String   @map("source_name")
  sourceId           String?   @map("source_id")
  sourceUrl          String   @map("source_url")
  title              String
  description        String? 
  contentHash        String   @map("content_hash")
  rawData            Json     @map("raw_data")
  normalizedData     Json     @map("normalized_data")
  locationName       String?   @map("location_name")
  locationLat        Decimal? @map("location_lat")
  locationLng        Decimal? @map("location_lng")
  sourcePublishedAt  DateTime?  @map("source_published_at")
  verifiedPublishedAt DateTime? @map("verified_published_at")
  firstSeenAt        DateTime @default(now()) @map("first_seen_at")
  lastSeenAt         DateTime @default(now()) @map("last_seen_at")
  expiresAt          DateTime? @map("expires_at")
  freshnessScore     Float    @default(1.0) @map("freshness_score")
  relevanceScore     Float    @default(0.5) @map("relevance_score")
  qualityScore       Float    @default(0.5) @map("quality_score")
  competitionScore   Float?    @map("competition_score")
  isActive           Boolean  @default(true) @map("is_active")
  isDuplicateOf      String?  @map("is_duplicate_of")
  createdAt          DateTime @default(now()) @map("created_at")
  updatedAt          DateTime @updatedAt @map("updated_at")

  duplicate          SearchResult?  @relation("Duplicates", fields: [isDuplicateOf], references: [id])
  duplicates         SearchResult[] @relation("Duplicates")
  interactions       UserInteraction[]

  @@index([useCase])
  @@index([sourceName])
  @@index([contentHash])
  @@index([sourcePublishedAt])
  @@map("search_results")
}

model User {
  id          String   @id @default(uuid())
  email       String?   @unique
  preferences Json     @default("{}")
  createdAt   DateTime @default(now()) @map("created_at")

  savedSearches SavedSearch[]
  interactions  UserInteraction[]
  conversations Conversation[]

  @@map("users")
}

model SavedSearch {
  id             String   @id @default(uuid())
  userId         String   @map("user_id")
  name           String
  useCase        String   @map("use_case")
  filters        Json
  alertEnabled   Boolean  @default(false) @map("alert_enabled")
  alertFrequency String?   @map("alert_frequency")
  alertChannel   String?  @map("alert_channel")
  lastAlertAt    DateTime?  @map("last_alert_at")
  lastRunAt      DateTime? @map("last_run_at")
  lastResultCount Int?     @map("last_result_count")
  createdAt      DateTime @default(now()) @map("created_at")
  updatedAt      DateTime @updatedAt @map("updated_at")

  user User @relation(fields: [userId], references: [id])

  @@map("saved_searches")
}

model UserInteraction {
  id              String   @id @default(uuid())
  userId          String   @map("user_id")
  resultId        String   @map("result_id")
  interactionType String   @map("interaction_type")
  metadata        Json? 
  createdAt       DateTime @default(now()) @map("created_at")

  user   User         @relation(fields: [userId], references: [id])
  result SearchResult @relation(fields: [resultId], references: [id])

  @@index([userId])
  @@index([resultId])
  @@map("user_interactions")
}

model Conversation {
  id            String   @id @default(uuid())
  userId        String?   @map("user_id")
  useCase       String?   @map("use_case")
  currentFilters Json?   @map("current_filters")
  createdAt     DateTime @default(now()) @map("created_at")
  updatedAt     DateTime @updatedAt @map("updated_at")

  user     User?                 @relation(fields: [userId], references: [id])
  messages ConversationMessage[]

  @@map("conversations")
}

model Con