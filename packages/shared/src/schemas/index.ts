// Schema Registry - Central export and registry for all use-case schemas

import { FilterSchema } from '../types/filters';
import { jobsSchema } from './jobs.schema';
import { eventsSchema } from './events.schema';
import { reviewsSchema } from './reviews.schema';
import { housingSchema } from './housing.schema';

// Export individual schemas
export { jobsSchema } from './jobs.schema';
export { eventsSchema } from './events.schema';
export { reviewsSchema } from './reviews.schema';
export { housingSchema } from './housing.schema';

// Schema Registry - Map of all available schemas by use case ID
export const schemaRegistry: Record<string, FilterSchema> = {
  jobs: jobsSchema,
  events: eventsSchema,
  reviews: reviewsSchema,
  housing: housingSchema,
};

// Get schema by use case ID
export function getSchema(useCaseId: string): FilterSchema | undefined {
  return schemaRegistry[useCaseId];
}

// Get all available use case IDs
export function getAvailableUseCases(): string[] {
  return Object.keys(schemaRegistry);
}

// Get all schemas as an array
export function getAllSchemas(): FilterSchema[] {
  return Object.values(schemaRegistry);
}

// Get schema metadata (lightweight info for UI)
export interface SchemaMetadata {
  useCaseId: string;
  useCaseName: string;
  description: string;
  icon: string;
  filterCount: number;
  dataSourceCount: number;
}

export function getSchemasMetadata(): SchemaMetadata[] {
  return getAllSchemas().map((schema) => ({
    useCaseId: schema.useCaseId,
    useCaseName: schema.useCaseName,
    description: schema.description,
    icon: schema.icon,
    filterCount: schema.filters.length,
    dataSourceCount: schema.dataSources.length,
  }));
}

// Get filter by ID from a schema
export function getFilterFromSchema(
  useCaseId: string,
  filterId: string
) {
  const schema = getSchema(useCaseId);
  if (!schema) return undefined;
  return schema.filters.find((f) => f.id === filterId);
}

// Get filters by category from a schema
export function getFiltersByCategory(
  useCaseId: string,
  category: 'basic' | 'advanced' | 'sources'
) {
  const schema = getSchema(useCaseId);
  if (!schema) return [];
  return schema.filters
    .filter((f) => f.category === category)
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

// Get all data sources for a schema
export function getDataSources(useCaseId: string) {
  const schema = getSchema(useCaseId);
  if (!schema) return [];
  return schema.dataSources;
}

// Validate filter values against schema
export function validateFilterValue(
  useCaseId: string,
  filterId: string,
  value: unknown
): { valid: boolean; error?: string } {
  const filter = getFilterFromSchema(useCaseId, filterId);
  
  if (!filter) {
    return { valid: false, error: `Filter "${filterId}" not found in schema "${useCaseId}"` };
  }

  // Check required
  if (filter.required && (value === undefined || value === null || value === '')) {
    return { valid: false, error: `${filter.label} is required` };
  }

  // Check validation rules if present
  if (filter.validation && value !== undefined && value !== null) {
    const { min, max, pattern, custom } = filter.validation;

    if (typeof value === 'number') {
      if (min !== undefined && value < min) {
        return { valid: false, error: `${filter.label} must be at least ${min}` };
      }
      if (max !== undefined && value > max) {
        return { valid: false, error: `${filter.label} must be at most ${max}` };
      }
    }

    if (typeof value === 'string' && pattern) {
      const regex = new RegExp(pattern);
      if (!regex.test(value)) {
        return { valid: false, error: `${filter.label} format is invalid` };
      }
    }

    if (custom) {
      const customResult = custom(value);
      if (customResult !== true) {
        return { valid: false, error: typeof customResult === 'string' ? customResult : `${filter.label} is invalid` };
      }
    }
  }

  return { valid: true };
}

// Get synonyms map for NLP processing
export function getSynonymsMap(useCaseId: string): Record<string, string[]> {
  const schema = getSchema(useCaseId);
  if (!schema) return {};

  const synonymsMap: Record<string, string[]> = {};
  for (const filter of schema.filters) {
    if (filter.synonyms && filter.synonyms.length > 0) {
      synonymsMap[filter.id] = filter.synonyms;
    }
  }
  return synonymsMap;
}

// Get semantic descriptions for agent context
export function getSemanticDescriptions(useCaseId: string): Record<string, string> {
  const schema = getSchema(useCaseId);
  if (!schema) return {};

  const descriptions: Record<string, string> = {};
  for (const filter of schema.filters) {
    if (filter.semanticDescription) {
      descriptions[filter.id] = filter.semanticDescription;
    }
  }
  return descriptions;
}

// Type exports for external use
export type { FilterSchema } from '../types/filters';
