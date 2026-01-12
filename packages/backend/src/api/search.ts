import { Router, type Router as ExpressRouter } from 'express';
import { getSchema, getFiltersByCategory, validateFilterValue } from '@nimbus-watch/shared';

export const searchRouter: ExpressRouter = Router();

// Get schema for a use case
searchRouter.get('/schema/:useCaseId', (req, res) => {
  const { useCaseId } = req.params;
  const schema = getSchema(useCaseId);
  
  if (!schema) {
    return res.status(404).json({ error: `Schema not found: ${useCaseId}` });
  }
  
  res.json(schema);
});

// Get filters by category
searchRouter.get('/schema/:useCaseId/filters/:category', (req, res) => {
  const { useCaseId, category } = req.params;
  
  if (!['basic', 'advanced', 'sources'].includes(category)) {
    return res.status(400).json({ error: 'Invalid category' });
  }
  
  const filters = getFiltersByCategory(useCaseId, category as 'basic' | 'advanced' | 'sources');
  res.json(filters);
});

// Validate filter values
searchRouter.post('/validate', (req, res) => {
  const { useCaseId, filters } = req.body;
  
  const errors: Record<string, string> = {};
  
  for (const [filterId, value] of Object.entries(filters)) {
    const result = validateFilterValue(useCaseId, filterId, value);
    if (!result.valid && result.error) {
      errors[filterId] = result.error;
    }
  }
  
  res.json({
    valid: Object.keys(errors).length === 0,
    errors,
  });
});

// Execute search (placeholder - would connect to actual scrapers)
searchRouter.post('/execute', async (req, res) => {
  const { useCaseId, filters, sort, pagination } = req.body;
  
  // Validate use case
  const schema = getSchema(useCaseId);
  if (!schema) {
    return res.status(400).json({ error: 'Invalid use case' });
  }
  
  // In production, this would:
  // 1. Validate all filters
  // 2. Query the appropriate data sources
  // 3. Aggregate and deduplicate results
  // 4. Apply sorting and pagination
  
  // Return placeholder response
  res.json({
    results: [],
    total: 0,
    page: pagination?.page || 1,
    pageSize: pagination?.pageSize || 20,
    filters,
    sort,
    executedAt: new Date().toISOString(),
  });
});
