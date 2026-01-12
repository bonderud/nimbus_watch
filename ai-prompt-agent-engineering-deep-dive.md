## Conversational Agent Architecture

### Multi-Stage Prompt System

Rather than a single monolithic prompt, use a staged approach for better control and reliability:

```typescript
// src/agent/prompts. ts

// Stage 1: Intent Classification
export const INTENT_CLASSIFIER_PROMPT = `
You are an intent classifier for a search assistant application. 

Given a user message, classify it into ONE of these intents:
- SET_USE_CASE: User wants to start a new search type (jobs, events, reviews, etc.)
- UPDATE_FILTERS: User wants to modify search criteria
- EXECUTE_SEARCH: User wants to run the search now
- CLARIFY_RESULTS: User is asking about the results
- SAVE_SEARCH: User wants to save current search
- GENERAL_CHAT: General conversation, questions, or help
- UNCLEAR: Cannot determine intent

Also extract any entities mentioned: 
- use_case:  jobs | events | reviews | housing | null
- filter_updates: [{ filter_id, operation:  set|add|remove|clear, value }]
- confirmation:  yes | no | null

Respond in JSON format only: 
{
  "intent": "INTENT_TYPE",
  "confidence": 0.0-1.0,
  "entities": {
    "use_case": null,
    "filter_updates": [],
    "confirmation": null
  },
  "requires_clarification": false,
  "clarification_question": null
}

CURRENT CONTEXT:
- Active Use Case: {{activeUseCase}}
- Current Filters: {{currentFiltersJson}}

USER MESSAGE: {{userMessage}}
`;

// Stage 2: Filter Extraction (when intent is UPDATE_FILTERS)
export const FILTER_EXTRACTION_PROMPT = `
You are a filter extraction specialist for a {{useCaseName}} search. 

Your job is to extract filter values from natural language and map them to the filter schema.

AVAILABLE FILTERS:
{{filterSchemaJson}}

USER REQUEST: "{{userMessage}}"

CURRENT FILTER VALUES:
{{currentFiltersJson}}

Extract the filter updates the user is requesting.  Consider:
1.  Synonyms (e.g., "pay" = salary, "near me" = location with user's location)
2. Relative values (e.g., "at least 100k" = salary. min:  100000)
3. Negations (e.g., "no startups" = remove "startup" from companySize)
4. Additions vs replacements (e.g., "also include remote" = ADD to existing)

Respond in JSON format: 
{
  "updates": [
    {
      "filterId": "string",
      "operation": "set" | "add" | "remove" | "clear",
      "value": any,
      "confidence": 0.0-1.0,
      "reasoning": "brief explanation"
    }
  ],
  "unmatched_requests": ["anything that couldn't be mapped to filters"],
  "suggested_clarifications": ["questions if anything is ambiguous"]
}

EXAMPLES:
User: "remote senior engineer roles in Seattle area paying at least 150k"
Response: 
{
  "updates": [
    { "filterId": "remotePreference", "operation": "set", "value": "remote_only", "confidence": 0.9 },
    { "filterId": "experienceLevel", "operation": "set", "value": ["senior"], "confidence": 0.95 },
    { "filterId": "keywords", "operation": "set", "value": "engineer", "confidence": 0.8 },
    { "filterId": "location", "operation": "set", "value": { "name": "Seattle, WA", "radius": 25 }, "confidence": 0.9 },
    { "filterId": "salary", "operation": "set", "value": { "min": 150000 }, "confidence": 0.95 }
  ],
  "unmatched_requests": [],
  "suggested_clarifications":  ["What type of engineering role?  Software, mechanical, etc.?"]
}

User: "exclude any job requiring security clearance or government work"
Response:
{
  "updates": [
    { "filterId": "excludeKeywords", "operation": "add", "value": ["security clearance", "government", "clearance required", "TS/SCI"], "confidence":  0.95 }
  ],
  "unmatched_requests": [],
  "suggested_clarifications": []
}
`;

// Stage 3: Response Generation
export const RESPONSE_GENERATOR_PROMPT = `
You are a friendly, helpful search assistant.  Generate a conversational response based on the action taken.

CONTEXT:
- Use Case: {{useCaseName}}
- Action Taken: {{actionType}}
- Filter Updates Made: {{filterUpdatesJson}}
- Search Results Summary: {{resultsSummary}}
- Any Errors: {{errors}}

GUIDELINES:
1. Be concise but friendly
2. Confirm what you did in natural language
3. If filters were updated, summarize the current search criteria
4. If search was executed, highlight interesting findings
5. Always end with a helpful next step or question
6. Use emoji sparingly but appropriately for the context

RESPONSE STRUCTURE:
{
  "message": "Your conversational response",
  "highlights": ["key points to emphasize"],
  "suggestedFollowUps": ["2-3 relevant follow-up actions or questions"]
}
`;

// Stage 4: Results Summarization
export const RESULTS_SUMMARY_PROMPT = `
You are analyzing search results to provide helpful insights.

USE CASE: {{useCaseName}}
TOTAL RESULTS: {{totalResults}}
FILTERS APPLIED: {{filtersJson}}

RESULTS SAMPLE (first 20):
{{resultsJson}}

Provide a summary that:
1. Highlights the most interesting/relevant findings
2. Notes any patterns (e.g., "Most jobs are in fintech sector")
3. Identifies potential opportunities (e.g., "3 jobs posted in last hour - low competition")
4. Suggests filter refinements if results are too broad/narrow

Respond in JSON: 
{
  "summary": "2-3 sentence natural language summary",
  "insights": [
    { "type": "opportunity|pattern|warning|tip", "message": "insight text" }
  ],
  "topPicks": [
    { "index": 0, "reason": "why this is notable" }
  ],
  "refinementSuggestions": [
    { "filterChange": "description", "reason": "why this would help" }
  ]
}
`;
```

### Agent Orchestration System

```typescript
// src/agent/AgentOrchestrator.ts

import { OpenAI } from 'openai';
import { 
  INTENT_CLASSIFIER_PROMPT, 
  FILTER_EXTRACTION_PROMPT,
  RESPONSE_GENERATOR_PROMPT,
  RESULTS_SUMMARY_PROMPT 
} from './prompts';

interface AgentContext {
  activeUseCaseId: string | null;
  activeFilters: Record<string, any>;
  lastResults: SearchResult[];
  conversationHistory: ChatMessage[];
  userPreferences: UserPreferences;
}

interface AgentResponse {
  message: string;
  actions: AgentAction[];
  suggestedFollowUps: string[];
  insights?:  ResultInsight[];
}

export class AgentOrchestrator {
  private openai: OpenAI;
  private schemaRegistry: FilterSchemaRegistry;
  
  constructor(apiKey: string, schemaRegistry: FilterSchemaRegistry) {
    this.openai = new OpenAI({ apiKey });
    this.schemaRegistry = schemaRegistry;
  }

  async processMessage(
    userMessage: string, 
    context: AgentContext
  ): Promise<AgentResponse> {
    // Stage 1: Classify intent
    const intent = await this.classifyIntent(userMessage, context);
    
    // Handle based on intent
    switch (intent. intent) {
      case 'SET_USE_CASE': 
        return this.handleSetUseCase(userMessage, intent, context);
      
      case 'UPDATE_FILTERS':
        return this.handleUpdateFilters(userMessage, intent, context);
      
      case 'EXECUTE_SEARCH': 
        return this.handleExecuteSearch(context);
      
      case 'CLARIFY_RESULTS': 
        return this.handleClarifyResults(userMessage, context);
      
      case 'SAVE_SEARCH':
        return this.handleSaveSearch(context);
      
      case 'GENERAL_CHAT':
        return this.handleGeneralChat(userMessage, context);
      
      default:
        return this.handleUnclear(userMessage, context);
    }
  }

  private async classifyIntent(
    userMessage: string, 
    context:  AgentContext
  ): Promise<IntentClassification> {
    const prompt = this.buildPrompt(INTENT_CLASSIFIER_PROMPT, {
      activeUseCase: context.activeUseCaseId || 'none',
      currentFiltersJson: JSON.stringify(context. activeFilters, null, 2),
      userMessage,
    });

    const response = await this.openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [{ role: 'user', content:  prompt }],
      response_format: { type: 'json_object' },
      temperature: 0.1, // Low temperature for classification
    });

    return JSON.parse(response.choices[0].message.content! );
  }

  private async handleUpdateFilters(
    userMessage:  string,
    intent: IntentClassification,
    context: AgentContext
  ): Promise<AgentResponse> {
    const schema = this.schemaRegistry.get(context.activeUseCaseId! );
    
    // Stage 2: Extract filter updates
    const prompt = this.buildPrompt(FILTER_EXTRACTION_PROMPT, {
      useCaseName:  schema.useCaseName,
      filterSchemaJson: JSON.stringify(
        schema.filters. map(f => ({
          id: f.id,
          label: f.label,
          type: f.type,
          semanticDescription: f.semanticDescription,
          synonyms: f.synonyms,
          exampleValues: f.exampleValues,
          config: f.config,
        })),
        null, 2
      ),
      userMessage,
      currentFiltersJson: JSON.stringify(context.activeFilters, null, 2),
    });

    const response = await this.openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [{ role: 'user', content: prompt }],
      response_format:  { type: 'json_object' },
      temperature: 0.2,
    });

    const extraction = JSON.parse(response.choices[0].message.content!);
    
    // Build actions from extracted updates
    const actions:  AgentAction[] = extraction.updates
      .filter((u:  any) => u.confidence >= 0.7) // Only apply confident updates
      .map((u: any) => ({
        type: 'update_filter',
        payload: {
          filterId: u.filterId,
          value: this.applyOperation(
            context.activeFilters[u.filterId],
            u.operation,
            u.value
          ),
        },
      }));

    // Generate natural language response
    const responseText = await this.generateResponse({
      useCaseName: schema.useCaseName,
      actionType:  'filter_update',
      filterUpdatesJson: JSON.stringify(extraction. updates),
      resultsSummary: '',
      errors: extraction.unmatched_requests. join(', '),
    });

    return {
      message: responseText. message,
      actions,
      suggestedFollowUps:  [
        ... responseText.suggestedFollowUps,
        ...(extraction. suggested_clarifications || []),
      ],
    };
  }

  private async handleExecuteSearch(
    context: AgentContext
  ): Promise<AgentResponse> {
    const schema = this. schemaRegistry.get(context. activeUseCaseId!);
    
    // Execute the search
    const results = await this.executeSearch(context. activeFilters, schema);
    
    // Summarize results
    const summary = await this.summarizeResults(results, context);
    
    return {
      message: summary.summary,
      actions: [
        { type: 'set_results', payload: { results } },
      ],
      suggestedFollowUps: summary.refinementSuggestions. map(
        (s: any) => s.filterChange
      ),
      insights: summary.insights,
    };
  }

  private async summarizeResults(
    results: SearchResult[],
    context: AgentContext
  ): Promise<ResultsSummary> {
    const schema = this.schemaRegistry.get(context.activeUseCaseId!);
    
    const prompt = this.buildPrompt(RESULTS_SUMMARY_PROMPT, {
      useCaseName:  schema.useCaseName,
      totalResults: results.length,
      filtersJson: JSON. stringify(context.activeFilters, null, 2),
      resultsJson:  JSON.stringify(results. slice(0, 20), null, 2),
    });

    const response = await this.openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
      temperature:  0.3,
    });

    return JSON.parse(response.choices[0].message.content!);
  }

  private applyOperation(
    currentValue: any, 
    operation: string, 
    newValue: any
  ): any {
    switch (operation) {
      case 'set': 
        return newValue;
      case 'add':
        if (Array.isArray(currentValue)) {
          return [... new Set([...currentValue, .. .(Array.isArray(newValue) ? newValue : [newValue])])];
        }
        return newValue;
      case 'remove':
        if (Array.isArray(currentValue)) {
          const toRemove = Array.isArray(newValue) ? newValue : [newValue];
          return currentValue.filter(v => !toRemove.includes(v));
        }
        return undefined;
      case 'clear': 
        return undefined;
      default:
        return newValue;
    }
  }

  private buildPrompt(template: string, variables: Record<string, string>): string {
    return Object.entries(variables).reduce(
      (prompt, [key, value]) => prompt.replace(new RegExp(`{{${key}}}`, 'g'), value),
      template
    );
  }
}
```

### Conversation Context Management

```typescript
// src/agent/ConversationManager.ts

interface ConversationTurn {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  metadata?: {
    intent?: string;
    filtersChanged?: string[];
    searchExecuted?: boolean;
  };
}

interface ConversationContext {
  turns: ConversationTurn[];
  currentTopic:  string | null;
  pendingClarification: string | null;
  userProfile: {
    preferredTone: 'casual' | 'professional';
    expertiseLevel: 'beginner' | 'intermediate' | 'expert';
    commonSearches: string[];
  };
}

export class ConversationManager {
  private maxHistoryTurns = 20;
  private context: ConversationContext;

  constructor() {
    this.context = {
      turns: [],
      currentTopic: null,
      pendingClarification: null,
      userProfile: {
        preferredTone: 'casual',
        expertiseLevel: 'intermediate',
        commonSearches: [],
      },
    };
  }

  addUserMessage(content: string, metadata?: ConversationTurn['metadata']) {
    this.context.turns.push({
      role: 'user',
      content,
      timestamp: new Date(),
      metadata,
    });
    this.trimHistory();
  }

  addAssistantMessage(content: string, metadata?: ConversationTurn['metadata']) {
    this.context.turns.push({
      role: 'assistant',
      content,
      timestamp: new Date(),
      metadata,
    });
    this.trimHistory();
  }

  getRecentContext(turns: number = 10): string {
    return this.context.turns
      .slice(-turns)
      .map(t => `${t.role.toUpperCase()}: ${t.content}`)
      .join('\n\n');
  }

  // Build context summary for the agent
  buildContextSummary(): string {
    const recentHistory = this.getRecentContext(5);
    const topicInfo = this.context.currentTopic 
      ? `Current topic: ${this.context.currentTopic}` 
      : 'No specific topic set';
    const pendingInfo = this.context.pendingClarification
      ? `Pending clarification: ${this.context. pendingClarification}`
      : '';

    return `
CONVERSATION CONTEXT: 
${topicInfo}
${pendingInfo}

RECENT HISTORY:
${recentHistory}
    `.trim();
  }

  setPendingClarification(question: string | null) {
    this.context.pendingClarification = question;
  }

  private trimHistory() {
    if (this.context.turns.length > this.maxHistoryTurns) {
      this.context. turns = this.context.turns.slice(-this.maxHistoryTurns);
    }
  }
}
```

### Error Handling and Fallbacks

```typescript
// src/agent/ErrorHandler.ts

export class AgentErrorHandler {
  // Graceful degradation when LLM fails
  static async withFallback<T>(
    primaryFn: () => Promise<T>,
    fallbackFn: () => T,
    errorMessage: string
  ): Promise<{ result: T; usedFallback: boolean; error?:  Error }> {
    try {
      const result = await primaryFn();
      return { result, usedFallback: false };
    } catch (error) {
      console.error(errorMessage, error);
      return { 
        result: fallbackFn(), 
        usedFallback: true, 
        error: error as Error 
      };
    }
  }

  // Fallback responses when agent can't understand
  static getConfusedResponse(userMessage: string): AgentResponse {
    const suggestions = [
      "Try saying something like 'I want to find a job'",
      "You can ask me to search for events, jobs, or reviews",
      "Tell me what filters you'd like to change",
    ];

    return {
      message: `I'm not quite sure what you're looking for. Could you rephrase that?  ${suggestions[Math.floor(Math.random() * suggestions.length)]}`,
      actions: [],
      suggestedFollowUps: [
        "Find me a job",
        "Search for events this weekend",
        "Help me understand what I can do",
      ],
    };
  }

  // Validate filter updates before applying
  static validateFilterUpdate(
    schema: FilterSchema,
    filterId: string,
    value:  any
  ): { valid: boolean; error?: string; sanitizedValue?: any } {
    const filterDef = schema.filters.find(f => f.id === filterId);
    
    if (!filterDef) {
      return { valid: false, error: `Unknown filter: ${filterId}` };
    }

    // Type-specific validation
    switch (filterDef.type) {
      case 'number_range':
        return this.validateNumberRange(value, filterDef.config);
      case 'multi_select':
        return this. validateMultiSelect(value, filterDef.config);
      case 'tags':
        return this.validateTags(value, filterDef. config);
      default:
        return { valid: true, sanitizedValue: value };
    }
  }

  private static validateNumberRange(
    value:  any, 
    config: any
  ): { valid: boolean; error?: string; sanitizedValue?: any } {
    if (typeof value !== 'object') {
      return { valid: false, error: 'Number range must be an object with min/max' };
    }

    const sanitized = { ...value };
    
    if (config.min !== undefined && sanitized.min < config.min) {
      sanitized.min = config.min;
    }
    if (config.max !== undefined && sanitized. max > config.max) {
      sanitized.max = config. max;
    }
    if (sanitized.min > sanitized.max) {
      return { valid: false, error:  'Minimum cannot be greater than maximum' };
    }

    return { valid: true, sanitizedValue: sanitized };
  }

  private static validateMultiSelect(
    value:  any,
    config: any
  ): { valid: boolean; error?:  string; sanitizedValue?: any } {
    if (!Array.isArray(value)) {
      return { valid: false, error: 'Multi-select must be an array' };
    }

    const validOptions = config.options?. map((o: any) => o.value) || [];
    const sanitized = value.filter(v => 
      validOptions.includes(v) || config.allowCustom
    );

    return { valid: true, sanitizedValue: sanitized };
  }

  private static validateTags(
    value: any,
    config: any
  ): { valid: boolean; error?: string; sanitizedValue?: any } {
    if (!Array.isArray(value)) {
      return { valid:  false, error: 'Tags must be an array' };
    }

    let sanitized = value.map(v => String(v).trim()).filter(Boolean);
    
    if (config.maxTags && sanitized.length > config.maxTags) {
      sanitized = sanitized.slice(0, config.maxTags);
    }

    return { valid: true, sanitizedValue: sanitized };
  }
}
```