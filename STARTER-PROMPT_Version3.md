# Starter Prompt for AI Coding Assistant

Use this prompt to kick off your first coding session in VS Code with Copilot or another AI assistant.

---

## Initial Setup Prompt

```
I want to build a web information gathering application with the following characteristics: 

## PROJECT OVERVIEW
A modular search platform that combines: 
1. Conversational AI interface (like ChatGPT)
2. E-commerce-style dynamic filtering (like shopping for furniture)
3. Multi-source web scraping and aggregation
4. Analytics and visualization of results

## USER EXPERIENCE FLOW
1. User opens app and chats:  "I want to find a job"
2. Agent responds and displays relevant filters for job search
3. User can either:
   - Fill out filters manually in the UI
   - Continue chatting:  "Remote senior engineer, 150k+, no startups"
4. Agent translates natural language to filter values
5. User clicks Search or says "search now"
6. App scrapes multiple sources, deduplicates, ranks results
7. Results display with analytics (salary distribution, competition, etc.)

## USE CASES TO SUPPORT
1. Job Search - with salary, location, remote, skills, company size filters
2. Local Events - with date, category, price, location filters
3. Reviews/Places - with rating, price level, cuisine, amenities filters
4. Housing - with rent/buy, beds, price, amenities filters

## TECH STACK
- Frontend: React 18 + TypeScript + Tailwind CSS + shadcn/ui
- State Management: Zustand
- Backend: Node.js + TypeScript + Express (or tRPC)
- Database: PostgreSQL + Prisma
- LLM: OpenAI GPT-4 (with option for Ollama local)
- Scraping: Playwright for dynamic sites
- Charts: Recharts

## PROJECT STRUCTURE
Use a monorepo with:
- packages/shared (types, schemas)
- packages/frontend (React app)
- packages/backend (API server)

## FIRST TASK
Let's start by setting up the project structure and implementing the core type system: 

1. Initialize the monorepo with pnpm workspaces
2. Create the shared package with TypeScript
3. Define the core types: 
   - FilterSchema, FilterDefinition, FilterType
   - ActiveFilters
   - AgentAction, AgentResponse
   - SearchResult
4. Create the filter schema for the Jobs use case

Please create the initial project structure and type definitions.
```

---

## Follow-Up Prompts by Phase

### Phase 1: Foundation

**After types are defined:**
```
Now let's set up the frontend package: 
1. Initialize React 18 with TypeScript and Vite
2. Set up Tailwind CSS with shadcn/ui
3. Create the basic app layout with: 
   - Sidebar (use case selector, saved searches)
   - Main content area (chat, filters, results)
4. Create the Zustand store for filter state

Reference the types we created in packages/shared. 
```

**After basic frontend setup:**
```
Now implement the DynamicFilterRenderer component:
1. Create a component that takes a FilterSchema and renders appropriate inputs
2. Implement these filter type components: 
   - TextFilter
   - NumberRangeFilter (with presets and slider)
   - SingleSelectFilter
   - MultiSelectFilter
   - LocationFilter (with geocoding)
   - TagsFilter
   - BooleanFilter
   - DateRangeFilter

Use the FilterDefinition. config to configure each filter type.
Make sure filters are organized by category (basic, advanced, sources).
```

### Phase 2: Chat & Agent

```
Now let's build the chat interface and agent system: 

1. Create the ChatPanel component with:
   - Message list display
   - User input field
   - Suggested follow-up buttons
   - Typing indicator

2. Set up the backend package with Express/tRPC

3. Implement the AgentOrchestrator with these stages:
   - Intent Classification (what does user want?)
   - Filter Extraction (natural language → filter values)
   - Response Generation (confirm actions, suggest next steps)

4. Create the prompt templates for each stage

Use OpenAI's API for the LLM calls.  Include fallback handling. 
```

### Phase 3: Search & Results

```
Now let's implement the search system:

1. Create the SearchOrchestrator that:
   - Takes ActiveFilters and returns SearchResults
   - Manages multiple data source adapters
   - Handles deduplication via content hashing
   - Computes freshness and relevance scores

2. Create a base DataSourceAdapter interface

3. Implement one adapter (start with a mock/sample data source)

4. Build the ResultsPanel component: 
   - Result cards with key information
   - Sort dropdown
   - Pagination
   - "More like this" / "Hide" actions

5. Connect everything end-to-end
```

### Phase 4: Analytics

```
Now let's add analytics and visualizations:

1. Create the AnalyticsEngine that computes:
   - Aggregate statistics (count, avg, median, distribution)
   - Category breakdowns
   - Trends and patterns
   - Insights and recommendations

2. Build chart components using Recharts: 
   - SalaryDistributionChart (histogram)
   - CategoryPieChart
   - CompetitionScatter (for jobs)
   - TrendLineChart
   - CalendarHeatmap (for events)
   - MarketGauge (for housing)

3. Create an AnalyticsPanel that displays relevant charts based on use case

4. Integrate analytics with the search results view
```

### Phase 5: Polish

```
Let's polish the application:

1. Add saved searches functionality: 
   - Save current filter configuration
   - List saved searches in sidebar
   - Load saved search

2. Implement real data sources:
   - Create Playwright scraper for [specific source]
   - Handle rate limiting and caching

3. Add error handling and loading states throughout

4. Make the UI responsive for mobile

5. Add keyboard shortcuts and accessibility
```

---

## Debugging Prompts

**When filter doesn't render correctly:**
```
The [FilterType] filter is not rendering correctly. Here's the filter definition:
[paste FilterDefinition]

And here's the current component code:
[paste component code]

The issue is:  [describe issue]

Please fix the component to handle this filter definition correctly.
```

**When agent extracts wrong values:**
```
The agent is extracting incorrect filter values. 

User message: "[user message]"
Expected extraction: [what it should be]
Actual extraction: [what it produced]

Current filter schema context:
[paste relevant filter definitions]

Please adjust the filter extraction prompt to handle this case correctly.
```

**When search returns duplicates:**
```
The search is returning duplicate results. Here are two results that should be deduplicated:

Result 1: [paste normalized data]
Result 2: [paste normalized data]

Current deduplication logic:
[paste code]

Please improve the deduplication to catch these as duplicates.
```

---

## Schema Extension Prompt

**To add a new use case:**
```
I want to add a new use case for [USE CASE NAME]. 

This use case should help users find [WHAT THEY'RE LOOKING FOR].

Key filters should include:
1. [Filter 1] - [description]
2. [Filter 2] - [description]
... 

Data sources to aggregate:
1. [Source 1]
2. [Source 2]

Analytics to show:
1. [Chart/metric 1]
2. [Chart/metric 2]

Please create: 
1. The FilterSchema for this use case (following the pattern in jobs.schema.ts)
2. Add it to the schema registry
3. Add the analytics computations to AnalyticsEngine
4. Create any use-case-specific chart components needed
```