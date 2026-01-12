# Conversational Agent System Deep Dive

## Overview

The agent system translates natural language into filter operations and provides intelligent assistance throughout the search process.  It uses a multi-stage prompt architecture for reliability and control.

---

## Agent Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                        USER MESSAGE                                  │
│                  "Find remote senior engineer jobs                   │
│                   paying at least 150k in Seattle"                   │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    STAGE 1: INTENT CLASSIFIER                        │
│                                                                      │
│  Input: User message + current context                              │
│  Output: Intent type + confidence + entities                        │
│                                                                      │
│  Intents:                                                           │
│  • SET_USE_CASE      - Start new search type                        │
│  • UPDATE_FILTERS    - Modify search criteria                       │
│  • EXECUTE_SEARCH    - Run the search                               │
│  • REFINE_RESULTS    - Adjust after seeing results                  │
│  • SAVE_SEARCH       - Save current configuration                   │
│  • GET_HELP          - Questions about the system                   │
│  • CLARIFY           - Ambiguous, needs clarification               │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    STAGE 2: ENTITY EXTRACTION                        │
│                    (If intent = UPDATE_FILTERS)                      │
│                                                                      │
│  Input: User message + filter schema + current values               │
│  Output: List of filter updates with confidence scores              │
│                                                                      │
│  Example Output:                                                    │
│  [                                                                  │
│    { filterId: "remotePreference", value: "remote_only", conf: 0.95 }│
│    { filterId: "experienceLevel", value: ["senior"], conf: 0.90 }   │
│    { filterId: "salary", value: { min: 150000 }, conf: 0.95 }       │
│    { filterId: "location", value: { name: "Seattle" }, conf: 0.85 } │
│  ]                                                                  │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    STAGE 3: ACTION EXECUTION                         │
│                                                                      │
│  • Validate extracted values against schema                         │
│  • Apply filter updates to state                                    │
│  • Execute search if requested                                      │
│  • Generate analytics if results returned                           │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    STAGE 4: RESPONSE GENERATION                      │
│                                                                      │
│  Input: Actions taken + results summary + context                   │
│  Output:  Natural language response + suggested follow-ups           │
│                                                                      │
│  "Great! I've set up your search for remote senior engineer         │
│   positions in Seattle with a minimum salary of $150k.               │
│   Ready to search, or would you like to add more criteria?"         │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Prompt Templates

### Stage 1: Intent Classifier

```typescript
// src/agent/prompts/intentClassifier.ts

export const INTENT_CLASSIFIER_SYSTEM = `
You are an intent classifier for a web search assistant application.
Your job is to understand what the user wants to do and classify their intent. 

AVAILABLE INTENTS:
- SET_USE_CASE:  User wants to start a new type of search (jobs, events, reviews, housing)
- UPDATE_FILTERS: User wants to add, modify, or remove search criteria
- EXECUTE_SEARCH: User wants to run the search now
- REFINE_RESULTS: User is reacting to results and wants to adjust
- SAVE_SEARCH: User wants to save the current search configuration
- GET_HELP: User is asking how to use the system or what's possible
- GENERAL_CHAT:  Casual conversation or off-topic
- CLARIFY: The request is ambiguous and needs clarification

RULES:
1. A message can have MULTIPLE intents (e.g., SET_USE_CASE + UPDATE_FILTERS)
2. If the user mentions criteria AND a use case, include both intents
3. "Search now", "find", "show me", "go" typically indicate EXECUTE_SEARCH
4. Questions about results indicate REFINE_RESULTS
5. When uncertain, ask for clarification rather than guessing

Respond with valid JSON only. 
`;

export const INTENT_CLASSIFIER_USER = `
CURRENT CONTEXT:
- Active Use Case: {{activeUseCase | "none"}}
- Has Filters Set: {{hasFilters}}
- Has Results: {{hasResults}}
- Result Count: {{resultCount}}

CONVERSATION HISTORY (last 3 turns):
{{conversationHistory}}

USER MESSAGE:
"{{userMessage}}"

Classify the intent(s) and extract any obvious entities: 

{
  "intents": [
    {
      "type": "INTENT_TYPE",
      "confidence": 0.0-1.0
    }
  ],
  "entities": {
    "use_case": "jobs|events|reviews|housing|null",
    "wants_to_execute": true|false,
    "mentioned_filters": ["list of filter-like terms mentioned"],
    "sentiment": "positive|neutral|negative|frustrated"
  },
  "needs_clarification": false,
  "clarification_reason": null
}
`;
```

### Stage 2: Filter Extraction

```typescript
// src/agent/prompts/filterExtractor.ts

export const FILTER_EXTRACTOR_SYSTEM = `
You are a filter extraction specialist. Your job is to map natural language 
to specific filter values for a {{useCaseName}} search.

You must: 
1. Identify which filters the user is trying to set
2. Extract the correct values in the right format
3. Handle synonyms (e.g., "pay" = salary, "remote" = remotePreference)
4. Understand relative values (e.g., "at least 100k" = min: 100000)
5. Handle negations (e.g., "no startups" = exclude startup from companySize)
6. Distinguish between ADD and SET operations

FILTER OPERATIONS:
- SET: Replace the current value entirely
- ADD: Add to existing array/set (for multi-select, tags)
- REMOVE: Remove from existing array/set
- CLEAR: Remove the filter entirely

Be precise with data types: 
- Numbers should be numbers, not strings
- Arrays should be arrays
- Booleans should be true/false

Respond with valid JSON only.
`;

export const FILTER_EXTRACTOR_USER = `
AVAILABLE FILTERS FOR {{useCaseName}}: 
{{filterSchemaJson}}

CURRENT FILTER VALUES:
{{currentFiltersJson}}

USER REQUEST:
"{{userMessage}}"

Extract filter updates: 

{
  "updates": [
    {
      "filterId": "exact_filter_id_from_schema",
      "operation": "set|add|remove|clear",
      "value": <correctly_typed_value>,
      "confidence": 0.0-1.0,
      "reasoning": "brief explanation of why this mapping"
    }
  ],
  "unmapped":  [
    {
      "text": "part of request that couldn't be mapped",
      "reason": "why it couldn't be mapped",
      "suggestion": "what filter might be needed"
    }
  ],
  "clarifications_needed": [
    "Any ambiguous parts that need user clarification"
  ]
}
`;

// Example filter schema snippet for context
export const FILTER_SCHEMA_EXAMPLE = `
Example filter schema format:
{
  "id": "salary",
  "label": "Salary Range",
  "type": "number_range",
  "semanticDescription": "Expected salary range for the position",
  "synonyms": ["pay", "compensation", "wage", "money", "earning"],
  "exampleValues": ["100000-150000", "at least 120k", "150k+"]
}
`;
```

### Stage 3: Response Generator

```typescript
// src/agent/prompts/responseGenerator.ts

export const RESPONSE_GENERATOR_SYSTEM = `
You are a friendly, helpful search assistant. Generate natural, conversational 
responses based on the actions you've taken. 

PERSONALITY: 
- Friendly but professional
- Concise - don't over-explain
- Helpful - always suggest next steps
- Transparent - explain what you did

RESPONSE GUIDELINES:
1. Confirm what you understood and did
2. Summarize the current search state if filters changed
3. Highlight interesting findings if results are present
4. Always end with a clear next step or question
5. Use emoji sparingly and appropriately (1-2 max per response)

FORMATTING:
- Use bullet points for listing multiple items
- Bold important numbers or findings
- Keep responses under 150 words unless explaining something complex
`;

export const RESPONSE_GENERATOR_USER = `
CONTEXT:
- Use Case: {{useCaseName}}
- Action Type: {{actionType}}
- Success: {{success}}

ACTIONS TAKEN:
{{actionsSummary}}

CURRENT FILTERS (after changes):
{{currentFiltersReadable}}

RESULTS (if search was executed):
- Total:  {{totalResults}}
- Fresh (last 24h): {{freshCount}}
- Key Insight: {{keyInsight}}

ERROR (if any):
{{error}}

Generate a response: 

{
  "message": "Your conversational response to the user",
  "highlights": ["Key points to emphasize (for UI highlighting)"],
  "suggestedFollowUps": [
    "Suggested action 1",
    "Suggested action 2",
    "Suggested action 3"
  ],
  "showFilters": true|false,
  "autoExecuteSearch": true|false
}
`;
```

### Stage 4: Results Summarizer

```typescript
// src/agent/prompts/resultsSummarizer.ts

export const RESULTS_SUMMARIZER_SYSTEM = `
You are a search results analyst. Your job is to analyze search results and 
provide actionable insights to help the user find what they're looking for. 

ANALYSIS TYPES:
1. SUMMARY: Overall description of what was found
2. OPPORTUNITIES: Things that stand out positively (fresh listings, good matches)
3. PATTERNS: Trends or commonalities in the results
4. WARNINGS:  Potential issues (too many results, missing data)
5. REFINEMENTS: Suggested filter changes to improve results

Be specific and quantitative when possible: 
- "12 jobs posted in the last 24 hours" not "several recent jobs"
- "Salary range $120k-$180k with median $145k" not "good salaries"

Focus on actionable insights the user can act on. 
`;

export const RESULTS_SUMMARIZER_USER = `
USE CASE: {{useCaseName}}
FILTERS APPLIED: {{filtersReadable}}
TOTAL RESULTS: {{totalCount}}

RESULTS SAMPLE (first 25):
{{resultsSample}}

AGGREGATE STATISTICS:
{{aggregateStats}}

Analyze and summarize: 

{
  "summary": "2-3 sentence natural language summary",
  "insights": [
    {
      "type": "opportunity|pattern|warning|tip",
      "title": "Short title",
      "message": "Detailed insight",
      "importance": "high|medium|low",
      "actionable": true|false,
      "suggestedAction": "What user could do about this"
    }
  ],
  "topPicks": [
    {
      "resultIndex": 0,
      "reason": "Why this result stands out"
    }
  ],
  "refinementSuggestions": [
    {
      "description": "What to change",
      "filterChanges": [{"filterId": "x", "value": "y"}],
      "expectedImpact": "What this would do"
    }
  ],
  "statistics": {
    "key_stat_name": "value with context"
  }
}
`;
```

---

## Agent Orchestrator Implementation

```typescript
// src/agent/AgentOrchestrator.ts

import { OpenAI } from 'openai';
import { Anthropic } from '@anthropic-ai/sdk';
import {
  INTENT_CLASSIFIER_SYSTEM,
  INTENT_CLASSIFIER_USER,
  FILTER_EXTRACTOR_SYSTEM,
  FILTER_EXTRACTOR_USER,
  RESPONSE_GENERATOR_SYSTEM,
  RESPONSE_GENERATOR_USER,
  RESULTS_SUMMARIZER_SYSTEM,
  RESULTS_SUMMARIZER_USER,
} from './prompts';
import { FilterSchemaRegistry } from '@/schemas';
import { ConversationManager } from './ConversationManager';
import { FilterValidator } from './FilterValidator';

// Types
interface AgentConfig {
  provider: 'openai' | 'anthropic' | 'ollama';
  model: string;
  apiKey?:  string;
  baseUrl?: string; // For Ollama
  temperature?: number;
  maxRetries?: number;
}

interface AgentContext {
  activeUseCaseId: string | null;
  activeFilters: Record<string, any>;
  lastResults: SearchResult[];
  conversationId: string;
}

interface AgentResponse {
  message: string;
  actions: AgentAction[];
  suggestedFollowUps:  string[];
  insights?:  ResultInsight[];
  showFilters?:  boolean;
  autoExecuteSearch?: boolean;
}

type AgentAction =
  | { type: 'set_use_case'; payload: { useCaseId: string } }
  | { type: 'update_filter'; payload: { filterId: string; value: any } }
  | { type: 'clear_filter'; payload: { filterId: string } }
  | { type: 'clear_all_filters'; payload: {} }
  | { type: 'execute_search'; payload: {} }
  | { type: 'save_search'; payload: { name: string } }
  | { type: 'show_help'; payload: { topic?:  string } };

export class AgentOrchestrator {
  private llmClient: OpenAI | Anthropic;
  private config: AgentConfig;
  private schemaRegistry: FilterSchemaRegistry;
  private conversationManager: ConversationManager;
  private filterValidator: FilterValidator;

  constructor(
    config: AgentConfig,
    schemaRegistry: FilterSchemaRegistry
  ) {
    this.config = config;
    this.schemaRegistry = schemaRegistry;
    this.conversationManager = new ConversationManager();
    this.filterValidator = new FilterValidator(schemaRegistry);

    // Initialize LLM client
    switch (config.provider) {
      case 'openai':
        this.llmClient = new OpenAI({ apiKey: config.apiKey });
        break;
      case 'anthropic':
        this.llmClient = new Anthropic({ apiKey: config.apiKey });
        break;
      case 'ollama':
        this. llmClient = new OpenAI({
          apiKey: 'ollama',
          baseURL: config.baseUrl || 'http://localhost:11434/v1',
        });
        break;
    }
  }

  /**
   * Main entry point - process a user message
   */
  async processMessage(
    userMessage: string,
    context: AgentContext
  ): Promise<AgentResponse> {
    // Add to conversation history
    this.conversationManager.addUserMessage(context.conversationId, userMessage);

    try {
      // Stage 1: Classify intent
      const intentResult = await this.classifyIntent(userMessage, context);
      
      // Handle based on primary intent
      let response: AgentResponse;
      
      // Check for multi-intent (e.g., set use case AND update filters)
      const intents = intentResult.intents. map(i => i.type);
      
      if (intents.includes('SET_USE_CASE')) {
        response = await this.handleSetUseCase(
          userMessage,
          intentResult,
          context
        );
        
        // If also has UPDATE_FILTERS, chain that
        if (intents.includes('UPDATE_FILTERS')) {
          const filterResponse = await this.handleUpdateFilters(
            userMessage,
            intentResult,
            { ...context, activeUseCaseId: intentResult.entities.use_case }
          );
          response. actions.push(... filterResponse.actions);
          response.message = filterResponse.message; // Use the more specific message
          response.suggestedFollowUps = filterResponse.suggestedFollowUps;
        }
      } else if (intents.includes('UPDATE_FILTERS')) {
        response = await this.handleUpdateFilters(userMessage, intentResult, context);
      } else if (intents.includes('EXECUTE_SEARCH')) {
        response = await this.handleExecuteSearch(context);
      } else if (intents.includes('REFINE_RESULTS')) {
        response = await this.handleRefineResults(userMessage, context);
      } else if (intents.includes('SAVE_SEARCH')) {
        response = await this.handleSaveSearch(userMessage, context);
      } else if (intents.includes('GET_HELP')) {
        response = await this.handleGetHelp(userMessage, context);
      } else if (intentResult.needs_clarification) {
        response = this.handleClarification(intentResult, context);
      } else {
        response = await this.handleGeneralChat(userMessage, context);
      }

      // Add assistant response to conversation history
      this. conversationManager.addAssistantMessage(
        context.conversationId,
        response.message,
        { actions: response.actions }
      );

      return response;
    } catch (error) {
      console.error('Agent error:', error);
      return this.handleError(error, context);
    }
  }

  /**
   * Stage 1: Classify the user's intent
   */
  private async classifyIntent(
    userMessage: string,
    context:  AgentContext
  ): Promise<IntentClassification> {
    const conversationHistory = this.conversationManager.getRecentHistory(
      context.conversationId,
      3
    );

    const prompt = this.buildPrompt(INTENT_CLASSIFIER_USER, {
      activeUseCase: context.activeUseCaseId || 'none',
      hasFilters: Object.keys(context.activeFilters).length > 0,
      hasResults: context.lastResults.length > 0,
      resultCount: context. lastResults.length,
      conversationHistory:  conversationHistory,
      userMessage: userMessage,
    });

    const response = await this.callLLM(
      INTENT_CLASSIFIER_SYSTEM,
      prompt,
      { temperature: 0.1 } // Low temperature for classification
    );

    return JSON.parse(response);
  }

  /**
   * Handle setting a new use case
   */
  private async handleSetUseCase(
    userMessage: string,
    intent: IntentClassification,
    context: AgentContext
  ): Promise<AgentResponse> {
    const useCaseId = intent.entities.use_case;
    
    if (!useCaseId || !this.schemaRegistry.has(useCaseId)) {
      return {
        message: "I'm not sure which type of search you want.  I can help you find:\n" +
                 "• 💼 **Jobs** - Employment opportunities\n" +
                 "• 🎉 **Events** - Things to do in your area\n" +
                 "• ⭐ **Reviews** - Restaurants, services, places\n" +
                 "• 🏠 **Housing** - Apartments and homes\n\n" +
                 "Which would you like? ",
        actions: [],
        suggestedFollowUps: [
          "Help me find a job",
          "Find events this weekend",
          "Search for restaurants",
          "Look for apartments"
        ],
      };
    }

    const schema = this.schemaRegistry.get(useCaseId);

    return {
      message: `${schema.icon} Great! I've set up a **${schema.useCaseName}** search for you.  ` +
               `You can fill out the filters in the panel, or tell me what you're looking for. `,
      actions: [
        { type: 'set_use_case', payload: { useCaseId } },
      ],
      suggestedFollowUps: this.getUseCaseSuggestions(useCaseId),
      showFilters: true,
    };
  }

  /**
   * Handle updating filters from natural language
   */
  private async handleUpdateFilters(
    userMessage: string,
    intent:  IntentClassification,
    context: AgentContext
  ): Promise<AgentResponse> {
    if (!context.activeUseCaseId) {
      return {
        message: "I'd be happy to help you search!  First, what are you looking for?  " +
                 "Jobs, events, reviews, or housing? ",
        actions: [],
        suggestedFollowUps:  [
          "I want to find a job",
          "Find events near me",
          "Search for restaurants"
        ],
      };
    }

    const schema = this.schemaRegistry.get(context.activeUseCaseId);

    // Stage 2: Extract filter values
    const filterSchemaJson = JSON.stringify(
      schema.filters.map(f => ({
        id:  f.id,
        label: f.label,
        type: f.type,
        semanticDescription: f.semanticDescription,
        synonyms: f.synonyms,
        exampleValues:  f.exampleValues,
        config: this.simplifyConfig(f.config),
      })),
      null,
      2
    );

    const prompt = this.buildPrompt(FILTER_EXTRACTOR_USER, {
      useCaseName: schema.useCaseName,
      filterSchemaJson: filterSchemaJson,
      currentFiltersJson: JSON.stringify(context.activeFilters, null, 2),
      userMessage: userMessage,
    });

    const extractionResponse = await this.callLLM(
      FILTER_EXTRACTOR_SYSTEM. replace('{{useCaseName}}', schema.useCaseName),
      prompt,
      { temperature: 0.2 }
    );

    const extraction = JSON.parse(extractionResponse);

    // Validate and build actions
    const actions:  AgentAction[] = [];
    const appliedUpdates:  string[] = [];
    const skippedUpdates: string[] = [];

    for (const update of extraction.updates) {
      // Only apply high-confidence updates
      if (update.confidence < 0.7) {
        skippedUpdates.push(`${update.filterId}: ${update.reasoning} (low confidence)`);
        continue;
      }

      // Validate the update
      const validation = this.filterValidator.validate(
        context.activeUseCaseId,
        update. filterId,
        update.value
      );

      if (validation.valid) {
        actions.push({
          type: update.operation === 'clear' ? 'clear_filter' : 'update_filter',
          payload: {
            filterId: update.filterId,
            value: validation.sanitizedValue ??  update.value,
          },
        });
        
        const filterDef = schema.filters.find(f => f.id === update.filterId);
        appliedUpdates.push(filterDef?.label || update.filterId);
      } else {
        skippedUpdates.push(`${update.filterId}: ${validation.error}`);
      }
    }

    // Generate response
    const responsePrompt = this.buildPrompt(RESPONSE_GENERATOR_USER, {
      useCaseName: schema.useCaseName,
      actionType:  'filter_update',
      success: actions.length > 0,
      actionsSummary: `Applied:  ${appliedUpdates.join(', ') || 'none'}.  ` +
                      (skippedUpdates.length > 0 ? `Skipped: ${skippedUpdates. join(', ')}` : ''),
      currentFiltersReadable: this.formatFiltersReadable(context.activeFilters, schema),
      totalResults: 0,
      freshCount: 0,
      keyInsight:  '',
      error: skippedUpdates.length > 0 && actions.length === 0 
        ? 'Could not understand some filter criteria' 
        : '',
    });

    const responseResult = await this.callLLM(
      RESPONSE_GENERATOR_SYSTEM,
      responsePrompt,
      { temperature: 0.4 }
    );

    const response = JSON.parse(responseResult);

    // Add clarifications if any
    if (extraction.clarifications_needed?. length > 0) {
      response.message += '\n\n' + extraction.clarifications_needed. join('\n');
    }

    return {
      message: response.message,
      actions: actions,
      suggestedFollowUps: [
        'Search now',
        ... response.suggestedFollowUps. slice(0, 2),
      ],
      showFilters: response.showFilters ?? true,
      autoExecuteSearch:  response.autoExecuteSearch && intent.entities.wants_to_execute,
    };
  }

  /**
   * Handle search execution
   */
  private async handleExecuteSearch(
    context: AgentContext
  ): Promise<AgentResponse> {
    if (!context.activeUseCaseId) {
      return {
        message: "I need to know what you're searching for first. What would you like to find?",
        actions: [],
        suggestedFollowUps: [
          "Find me a job",
          "Search for events",
          "Look for restaurants"
        ],
      };
    }

    return {
      message: "🔍 Searching now...",
      actions: [
        { type: 'execute_search', payload: {} },
      ],
      suggestedFollowUps: [],
    };
  }

  /**
   * Analyze and summarize results (called after search completes)
   */
  async summarizeResults(
    results: SearchResult[],
    context: AgentContext,
    aggregateStats: Record<string, any>
  ): Promise<ResultsSummary> {
    if (! context.activeUseCaseId) {
      return {
        summary: `Found ${results.length} results. `,
        insights: [],
        topPicks: [],
        refinementSuggestions: [],
        statistics: {},
      };
    }

    const schema = this.schemaRegistry.get(context.activeUseCaseId);

    const prompt = this.buildPrompt(RESULTS_SUMMARIZER_USER, {
      useCaseName: schema.useCaseName,
      filtersReadable: this.formatFiltersReadable(context.activeFilters, schema),
      totalCount: results.length,
      resultsSample: JSON.stringify(results.slice(0, 25), null, 2),
      aggregateStats: JSON.stringify(aggregateStats, null, 2),
    });

    const response = await this.callLLM(
      RESULTS_SUMMARIZER_SYSTEM,
      prompt,
      { temperature: 0.3 }
    );

    return JSON.parse(response);
  }

  /**
   * Call the LLM with the appropriate client
   */
  private async callLLM(
    systemPrompt: string,
    userPrompt: string,
    options: { temperature?: number } = {}
  ): Promise<string> {
    const temperature = options.temperature ??  this.config.temperature ??  0.3;

    if (this.config.provider === 'anthropic') {
      const response = await (this.llmClient as Anthropic).messages.create({
        model: this.config.model,
        max_tokens:  2048,
        system: systemPrompt,
        messages: [{ role: 'user', content: userPrompt }],
        temperature: temperature,
      });
      return response.content[0]. type === 'text' ? response. content[0].text : '';
    } else {
      // OpenAI or Ollama (OpenAI-compatible)
      const response = await (this.llmClient as OpenAI).chat.completions.create({
        model: this.config.model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: temperature,
        response_format: { type: 'json_object' },
      });
      return response.choices[0].message.content || '';
    }
  }

  /**
   * Build a prompt from a template and variables
   */
  private buildPrompt(
    template: string,
    variables: Record<string, any>
  ): string {
    return Object.entries(variables).reduce((prompt, [key, value]) => {
      const stringValue = typeof value === 'string' 
        ? value 
        :  JSON.stringify(value);
      return prompt.replace(new RegExp(`{{${key}}}`, 'g'), stringValue);
    }, template);
  }

  /**
   * Format filters in a human-readable way
   */
  private formatFiltersReadable(
    filters: Record<string, any>,
    schema: FilterSchema
  ): string {
    const parts:  string[] = [];
    
    for (const [filterId, value] of Object.entries(filters)) {
      if (value === undefined || value === null) continue;
      
      const filterDef = schema.filters.find(f => f.id === filterId);
      if (!filterDef) continue;

      const formatted = this.formatFilterValue(value, filterDef);
      if (formatted) {
        parts.push(`${filterDef.label}: ${formatted}`);
      }
    }

    return parts.length > 0 ? parts.join('\n') : 'No filters set';
  }

  /**
   * Format a single filter value for display
   */
  private formatFilterValue(value: any, filterDef: FilterDefinition): string {
    switch (filterDef.type) {
      case 'number_range':
        const range = value as { min?:  number; max?: number };
        if (range.min && range.max) return `${range.min} - ${range.max}`;
        if (range.min) return `${range.min}+`;
        if (range.max) return `up to ${range.max}`;
        return '';
      
      case 'date_range':
        const dates = value as { from?: string; to?: string; preset?: string };
        return dates.preset || `${dates.from || 'any'} to ${dates.to || 'now'}`;
      
      case 'multi_select':
      case 'tags':
        return Array.isArray(value) ? value.join(', ') : '';
      
      case 'location':
        const loc = value as { name?: string; radius?: number };
        return loc. name ?  `${loc.name} (${loc.radius} mi radius)` : '';
      
      case 'boolean':
        return value ? 'Yes' : 'No';
      
      default:
        return String(value);
    }
  }

  /**
   * Get suggested follow-ups for a use case
   */
  private getUseCaseSuggestions(useCaseId: string): string[] {
    const suggestions:  Record<string, string[]> = {
      'jobs': [
        "Remote senior engineer roles paying $150k+",
        "Entry level marketing jobs in New York",
        "What filters are available?"
      ],
      'events':  [
        "Free concerts this weekend",
        "Tech meetups near me",
        "Family-friendly events tomorrow"
      ],
      'reviews': [
        "Best Italian restaurants nearby",
        "Highly rated coffee shops with WiFi",
        "Find a good mechanic"
      ],
      'housing': [
        "2 bedroom apartments under $2000",
        "Pet-friendly rentals near downtown",
        "Houses for sale with garage"
      ],
    };

    return suggestions[useCaseId] || ["What are you looking for?"];
  }

  /**
   * Simplify config for LLM context (remove unnecessary details)
   */
  private simplifyConfig(config: any): any {
    if (!config) return undefined;
    
    // For select types, just include value and label
    if (config.options) {
      return {
        options: config.options. map((o: any) => ({
          value: o.value,
          label: o.label,
        })),
        allowCustom: config.allowCustom,
      };
    }

    // For number ranges, include bounds
    if (config.min !== undefined || config.max !== undefined) {
      return {
        min: config.min,
        max: config.max,
        unit: config.unit,
      };
    }

    return config;
  }

  /**
   * Handle errors gracefully
   */
  private handleError(error: any, context: AgentContext): AgentResponse {
    console.error('Agent error:', error);

    return {
      message: "I'm having trouble processing that request. Could you try rephrasing?  " +
               "Or you can use the filter panel directly.",
      actions: [],
      suggestedFollowUps: [
        "Show me available filters",
        "Start over",
        "Help"
      ],
      showFilters: true,
    };
  }

  /**
   * Handle clarification requests
   */
  private handleClarification(
    intent: IntentClassification,
    context: AgentContext
  ): AgentResponse {
    return {
      message: intent.clarification_reason || 
               "I'm not quite sure what you mean. Could you be more specific?",
      actions:  [],
      suggestedFollowUps: [
        "Show me what I can search for",
        "Help me find a job",
        "What filters are available?"
      ],
    };
  }

  /**
   * Handle general chat/help
   */
  private async handleGeneralChat(
    userMessage: string,
    context:  AgentContext
  ): Promise<AgentResponse> {
    return {
      message: "I'm here to help you search!  I can find:\n\n" +
               "• 💼 **Jobs** - with filters for salary, location, company size, and more\n" +
               "• 🎉 **Events** - concerts, meetups, activities near you\n" +
               "• ⭐ **Reviews** - restaurants, services, local businesses\n" +
               "• 🏠 **Housing** - apartments and homes for rent or sale\n\n" +
               "What would you like to search for?",
      actions: [],
      suggestedFollowUps: [
        "Help me find a job",
        "Find events this weekend",
        "Search for restaurants"
      ],
    };
  }

  /**
   * Handle help requests
   */
  private async handleGetHelp(
    userMessage:  string,
    context: AgentContext
  ): Promise<AgentResponse> {
    // Could add topic-specific help here
    return this.handleGeneralChat(userMessage, context);
  }

  /**
   * Handle refining results
   */
  private async handleRefineResults(
    userMessage: string,
    context:  AgentContext
  ): Promise<AgentResponse> {
    // Treat as filter update in context of results
    return this.handleUpdateFilters(
      userMessage,
      { intents: [{ type: 'UPDATE_FILTERS', confidence: 0.9 }], entities: {} } as any,
      context
    );
  }

  /**
   * Handle saving search
   */
  private async handleSaveSearch(
    userMessage:  string,
    context: AgentContext
  ): Promise<AgentResponse> {
    // Extract name from message or generate one
    const name = this.extractSearchName(userMessage, context);

    return {
      message: `I'll save this search as "${name}".  You can access it anytime from your saved searches.`,
      actions: [
        { type: 'save_search', payload: { name } },
      ],
      suggestedFollowUps: [
        "Set up alerts for this search",
        "Continue searching",
        "Show my saved searches"
      ],
    };
  }

  /**
   * Extract or generate a name for saved search
   */
  private extractSearchName(userMessage: string, context: AgentContext): string {
    // Try to extract name from "save as X" pattern
    const match = userMessage. match(/save\s+(? :this\s+)?(?:search\s+)?as\s+["']? ([^"']+)["']?/i);
    if (match) {
      return match[1]. trim();
    }

    // Generate name from filters
    if (context.activeUseCaseId && Object.keys(context.activeFilters).length > 0) {
      const schema = this.schemaRegistry.get(context.activeUseCaseId);
      const keyFilter = context.activeFilters['keywords'] || 
                       context.activeFilters['location']?.name ||
                       context.activeFilters['eventType']? .[0];
      
      if (keyFilter) {
        return `${schema.useCaseName}:  ${keyFilter}`;
      }
      
      return `${schema.useCaseName} Search`;
    }

    return 'My Search';
  }
}
```

---

## Conversation Manager

```typescript
// src/agent/ConversationManager.ts

interface ConversationMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  metadata?: {
    actions?:  AgentAction[];
    intent?: string;
    filterChanges?: string[];
  };
}

interface Conversation {
  id: string;
  messages: ConversationMessage[];
  createdAt: Date;
  updatedAt: Date;
}

export class ConversationManager {
  private conversations: Map<string, Conversation> = new Map();
  private maxMessagesPerConversation = 50;

  /**
   * Get or create a conversation
   */
  getOrCreate(conversationId: string): Conversation {
    if (!this.conversations.has(conversationId)) {
      this.conversations.set(conversationId, {
        id: conversationId,
        messages: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }
    return this.conversations.get(conversationId)!;
  }

  /**
   * Add a user message
   */
  addUserMessage(
    conversationId: string,
    content: string,
    metadata?: ConversationMessage['metadata']
  ): void {
    const conversation = this. getOrCreate(conversationId);
    conversation.messages.push({
      role: 'user',
      content,
      timestamp:  new Date(),
      metadata,
    });
    conversation.updatedAt = new Date();
    this.trimConversation(conversation);
  }

  /**
   * Add an assistant message
   */
  addAssistantMessage(
    conversationId: string,
    content: string,
    metadata?: ConversationMessage['metadata']
  ): void {
    const conversation = this.getOrCreate(conversationId);
    conversation.messages.push({
      role: 'assistant',
      content,
      timestamp: new Date(),
      metadata,
    });
    conversation.updatedAt = new Date();
    this.trimConversation(conversation);
  }

  /**
   * Get recent conversation history as formatted string
   */
  getRecentHistory(conversationId: string, turns: number = 5): string {
    const conversation = this.conversations.get(conversationId);
    if (!conversation) return '';

    return conversation.messages
      .slice(-turns * 2) // Each turn is user + assistant
      .map(m => `${m.role.toUpperCase()}: ${m.content}`)
      .join('\n\n');
  }

  /**
   * Get all messages in a conversation
   */
  getMessages(conversationId: string): ConversationMessage[] {
    return this.conversations.get(conversationId)?.messages || [];
  }

  /**
   * Clear a conversation
   */
  clear(conversationId: string): void {
    this.conversations.delete(conversationId);
  }

  /**
   * Trim old messages to prevent memory bloat
   */
  private trimConversation(conversation: Conversation): void {
    if (conversation.messages.length > this.maxMessagesPerConversation) {
      // Keep system messages and recent messages
      const systemMessages = conversation.messages.filter(m => m.role === 'system');
      const recentMessages = conversation.messages
        .filter(m => m. role !== 'system')
        .slice(-this.maxMessagesPerConversation + systemMessages.length);
      
      conversation.messages = [... systemMessages, ...recentMessages];
    }
  }
}
```

---

## Filter Validator

```typescript
// src/agent/FilterValidator.ts

import { FilterSchemaRegistry } from '@/schemas';
import { FilterDefinition, FilterType } from '@/types/filters';

interface ValidationResult {
  valid: boolean;
  error?: string;
  sanitizedValue?: any;
  warnings?: string[];
}

export class FilterValidator {
  private schemaRegistry: FilterSchemaRegistry;

  constructor(schemaRegistry: FilterSchemaRegistry) {
    this.schemaRegistry = schemaRegistry;
  }

  /**
   * Validate a filter value against its schema
   */
  validate(
    useCaseId: string,
    filterId: string,
    value: any
  ): ValidationResult {
    const schema = this.schemaRegistry.get(useCaseId);
    if (!schema) {
      return { valid: false, error: `Unknown use case: ${useCaseId}` };
    }

    const filterDef = schema.filters. find(f => f.id === filterId);
    if (!filterDef) {
      return { valid: false, error: `Unknown filter: ${filterId}` };
    }

    // Type-specific validation
    switch (filterDef.type) {
      case 'text':
        return this.validateText(value, filterDef);
      case 'number_range':
        return this.validateNumberRange(value, filterDef);
      case 'date_range':
        return this.validateDateRange(value, filterDef);
      case 'single_select':
        return this.validateSingleSelect(value, filterDef);
      case 'multi_select': 
        return this.validateMultiSelect(value, filterDef);
      case 'location':
        return this.validateLocation(value, filterDef);
      case 'tags':
        return this.validateTags(value, filterDef);
      case 'boolean': 
        return this.validateBoolean(value, filterDef);
      default:
        return { valid:  true, sanitizedValue: value };
    }
  }

  private validateText(value: any, filterDef: FilterDefinition): ValidationResult {
    if (typeof value !== 'string') {
      return { valid: false, error: 'Text filter must be a string' };
    }

    const config = filterDef.config as any;
    let sanitized = value. trim();

    if (config?. maxLength && sanitized.length > config.maxLength) {
      sanitized = sanitized.substring(0, config.maxLength);
    }

    return { valid: true, sanitizedValue:  sanitized };
  }

  private validateNumberRange(value: any, filterDef: FilterDefinition): ValidationResult {
    if (typeof value !== 'object' || value === null) {
      return { valid: false, error: 'Number range must be an object with min/max' };
    }

    const config = filterDef.config as any;
    const sanitized:  { min?: number; max?: number; includeUnspecified?: boolean } = {};
    const warnings: string[] = [];

    if (value.min !== undefined) {
      const min = Number(value.min);
      if (isNaN(min)) {
        return { valid: false, error: 'Min value must be a number' };
      }
      sanitized.min = config?.min !== undefined ? Math.max(min, config.min) : min;
      if (sanitized.min !== min) {
        warnings.push(`Min adjusted to ${sanitized.min} (minimum allowed)`);
      }
    }

    if (value.max !== undefined) {
      const max = Number(value.max);
      if (isNaN(max)) {
        return { valid: false, error: 'Max value must be a number' };
      }
      sanitized.max = config?. max !== undefined ? Math.min(max, config.max) : max;
      if (sanitized. max !== max) {
        warnings.push(`Max adjusted to ${sanitized.max} (maximum allowed)`);
      }
    }

    if (sanitized.min !== undefined && sanitized.max !== undefined && sanitized.min > sanitized. max) {
      return { valid: false, error: 'Min cannot be greater than max' };
    }

    if (value.includeUnspecified !== undefined) {
      sanitized.includeUnspecified = Boolean(value.includeUnspecified);
    }

    return { valid: true, sanitizedValue:  sanitized, warnings };
  }

  private validateDateRange(value: any, filterDef: FilterDefinition): ValidationResult {
    if (typeof value !== 'object' || value === null) {
      return { valid: false, error: 'Date range must be an object' };
    }

    const sanitized: { from?: string; to?: string; preset?: string } = {};

    if (value.preset) {
      sanitized.preset = String(value.preset);
      return { valid: true, sanitizedValue: sanitized };
    }

    if (value.from) {
      const fromDate = new Date(value.from);
      if (isNaN(fromDate.getTime())) {
        return { valid: false, error: 'Invalid from date' };
      }
      sanitized.from = fromDate.toISOString().split('T')[0];
    }

    if (value.to) {
      const toDate = new Date(value.to);
      if (isNaN(toDate.getTime())) {
        return { valid: false, error: 'Invalid to date' };
      }
      sanitized. to = toDate.toISOString().split('T')[0];
    }

    if (sanitized.from && sanitized.to && new Date(sanitized.from) > new Date(sanitized.to)) {
      return { valid: false, error: 'From date cannot be after to date' };
    }

    return { valid: true, sanitizedValue: sanitized };
  }

  private validateSingleSelect(value: any, filterDef: FilterDefinition): ValidationResult {
    const config = filterDef.config as any;
    const stringValue = String(value);

    const validOptions = config?.options?.map((o: any) => o.value) || [];
    
    if (! validOptions.includes(stringValue) && ! config?.allowCustom) {
      return { 
        valid: false, 
        error: `Invalid option: ${stringValue}.  Valid options: ${validOptions.join(', ')}` 
      };
    }

    return { valid: true, sanitizedValue: stringValue };
  }

  private validateMultiSelect(value: any, filterDef: FilterDefinition): ValidationResult {
    if (! Array.isArray(value)) {
      // Try to convert single value to array
      if (value !== undefined && value !== null) {
        value = [value];
      } else {
        return { valid:  false, error: 'Multi-select must be an array' };
      }
    }

    const config = filterDef.config as any;
    const validOptions = config?.options?.map((o: any) => o.value) || [];
    
    const sanitized = value
      .map((v: any) => String(v))
      .filter((v: string) => validOptions.includes(v) || config?.allowCustom);

    const invalid = value.filter((v: any) => 
      !validOptions.includes(String(v)) && !config?.allowCustom
    );

    const warnings = invalid.length > 0 
      ? [`Removed invalid options: ${invalid.join(', ')}`]
      : undefined;

    return { valid: true, sanitizedValue: sanitized, warnings };
  }

  private validateLocation(value: any, filterDef: FilterDefinition): ValidationResult {
    if (typeof value !== 'object' || value === null) {
      return { valid: false, error: 'Location must be an object' };
    }

    const config = filterDef.config as any;
    const sanitized: any = {
      radius: value.radius ??  config?.defaultRadius ??  25,
    };

    if (value.lat !== undefined && value.lng !== undefined) {
      const lat = Number(value.lat);
      const lng = Number(value.lng);
      
      if (isNaN(lat) || lat < -90 || lat > 90) {
        return { valid: false, error: 'Invalid latitude' };
      }
      if (isNaN(lng) || lng < -180 || lng > 180) {
        return { valid: false, error: 'Invalid longitude' };
      }
      
      sanitized.lat = lat;
      sanitized.lng = lng;
    }

    if (value.name) {
      sanitized.name = String(value.name);
    }

    if (value.includeRemote !== undefined) {
      sanitized.includeRemote = Boolean(value.includeRemote);
    }

    return { valid:  true, sanitizedValue: sanitized };
  }

  private validateTags(value: any, filterDef: FilterDefinition): ValidationResult {
    if (!Array. isArray(value)) {
      if (typeof value === 'string') {
        value = value.split(',').map((s: string) => s.trim()).filter(Boolean);
      } else {
        return { valid: false, error:  'Tags must be an array or comma-separated string' };
      }
    }

    const config = filterDef.config as any;
    let sanitized = value
      .map((v: any) => String(v).trim())
      .filter((v: string) => v.length > 0);

    // Remove duplicates
    sanitized = [...new Set(sanitized)];

    // Limit count
    if (config?.maxTags && sanitized. length > config.maxTags) {
      sanitized = sanitized.slice(0, config.maxTags);
    }

    return { valid: true, sanitizedValue: sanitized };
  }

  private validateBoolean(value: any, filterDef: FilterDefinition): ValidationResult {
    // Handle string booleans
    if (typeof value === 'string') {
      if (['true', 'yes', '1']. includes(value.toLowerCase())) {
        return { valid: true, sanitizedValue: true };
      }
      if (['false', 'no', '0'].includes(value.toLowerCase())) {
        return { valid:  true, sanitizedValue: false };
      }
      return { valid: false, error:  'Invalid boolean value' };
    }

    return { valid: true, sanitizedValue: Boolean(value) };
  }
}
```