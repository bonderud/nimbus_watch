import { Router, type Router as ExpressRouter } from 'express';
import { getSchema, getSynonymsMap, getSemanticDescriptions } from '@nimbus-watch/shared';

export const agentRouter: ExpressRouter = Router();

interface ConversationMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface ConversationState {
  useCaseId: string;
  messages: ConversationMessage[];
  currentFilters: Record<string, unknown>;
}

// In-memory conversation store (use Redis in production)
const conversations = new Map<string, ConversationState>();

// Start a new conversation
agentRouter.post('/conversation/start', (req, res) => {
  const { useCaseId } = req.body;
  
  const schema = getSchema(useCaseId);
  if (!schema) {
    return res.status(400).json({ error: 'Invalid use case' });
  }
  
  const conversationId = `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  const state: ConversationState = {
    useCaseId,
    messages: [{
      role: 'system',
      content: buildSystemPrompt(useCaseId),
    }],
    currentFilters: {},
  };
  
  conversations.set(conversationId, state);
  
  res.json({
    conversationId,
    message: `I'm ready to help you search for ${schema.useCaseName.toLowerCase()}. What are you looking for?`,
  });
});

// Send a message to the conversation
agentRouter.post('/conversation/:conversationId/message', async (req, res) => {
  const { conversationId } = req.params;
  const { message } = req.body;
  
  const state = conversations.get(conversationId);
  if (!state) {
    return res.status(404).json({ error: 'Conversation not found' });
  }
  
  // Add user message
  state.messages.push({ role: 'user', content: message });
  
  // In production, this would call the LLM with:
  // 1. System prompt with schema context
  // 2. Conversation history
  // 3. User message
  // Then parse the response to extract filter updates
  
  // Placeholder response
  const assistantMessage = generatePlaceholderResponse(state.useCaseId, message);
  state.messages.push({ role: 'assistant', content: assistantMessage });
  
  res.json({
    message: assistantMessage,
    filters: state.currentFilters,
    suggestedFilters: [],
  });
});

// Get conversation state
agentRouter.get('/conversation/:conversationId', (req, res) => {
  const { conversationId } = req.params;
  
  const state = conversations.get(conversationId);
  if (!state) {
    return res.status(404).json({ error: 'Conversation not found' });
  }
  
  res.json({
    useCaseId: state.useCaseId,
    messages: state.messages.filter(m => m.role !== 'system'),
    currentFilters: state.currentFilters,
  });
});

// Update filters from agent
agentRouter.post('/conversation/:conversationId/filters', (req, res) => {
  const { conversationId } = req.params;
  const { filters } = req.body;
  
  const state = conversations.get(conversationId);
  if (!state) {
    return res.status(404).json({ error: 'Conversation not found' });
  }
  
  state.currentFilters = { ...state.currentFilters, ...filters };
  
  res.json({
    filters: state.currentFilters,
  });
});

// Helper: Build system prompt with schema context
function buildSystemPrompt(useCaseId: string): string {
  const schema = getSchema(useCaseId);
  const synonyms = getSynonymsMap(useCaseId);
  const descriptions = getSemanticDescriptions(useCaseId);
  
  if (!schema) return '';
  
  return `You are a helpful search assistant for ${schema.useCaseName}.
  
Available filters:
${schema.filters.map(f => `- ${f.id}: ${descriptions[f.id] || f.label} (type: ${f.type})`).join('\n')}

Synonyms to recognize:
${Object.entries(synonyms).map(([id, syns]) => `- ${id}: ${syns.join(', ')}`).join('\n')}

Your job is to:
1. Understand what the user is looking for
2. Extract relevant filter values from their natural language
3. Ask clarifying questions when needed
4. Confirm the search parameters before executing

Always respond in a friendly, helpful manner.`;
}

// Helper: Generate placeholder response
function generatePlaceholderResponse(useCaseId: string, userMessage: string): string {
  const schema = getSchema(useCaseId);
  
  // Simple keyword matching for demo purposes
  const lowerMessage = userMessage.toLowerCase();
  
  if (lowerMessage.includes('remote')) {
    return "I see you're interested in remote positions. I'll filter for remote work. Any other preferences like salary range or location?";
  }
  
  if (lowerMessage.includes('salary') || lowerMessage.includes('pay') || lowerMessage.includes('$')) {
    return "I'll set up a salary filter based on your requirements. What other criteria are important to you?";
  }
  
  return `I understand you're looking for ${schema?.useCaseName.toLowerCase() || 'results'}. Let me help you narrow down your search. Could you tell me more about your specific requirements?`;
}
