// Filter System Types

// ============================================
// FILTER TYPE DEFINITIONS
// ============================================

export type FilterType =
  | 'text'
  | 'number_range'
  | 'date_range'
  | 'single_select'
  | 'multi_select'
  | 'location'
  | 'tags'
  | 'boolean'
  | 'nested'
  | 'slider'
  | 'color'
  | 'time_range';

export type FilterCategory = 'basic' | 'advanced' | 'sources';

// ============================================
// OPTION TYPES
// ============================================

export interface SelectOption {
  value: string;
  label: string;
  icon?: string;
  description?: string;
  disabled?: boolean;
}

export interface RangePreset {
  label: string;
  min?: number;
  max?: number;
}

export interface DatePreset {
  label: string;
  value: [number, number]; // Days from now
}

// ============================================
// FILTER CONFIGS BY TYPE
// ============================================

export interface TextFilterConfig {
  placeholder?: string;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  suggestions?: string[];
}

export interface NumberRangeFilterConfig {
  min: number;
  max: number;
  step?: number;
  unit?: string;
  prefix?: string;
  suffix?: string;
  unitPosition?: 'prefix' | 'suffix';
  formatAs?: 'number' | 'currency' | 'percent';
  presets?: RangePreset[];
}

export interface DateRangeFilterConfig {
  minDate?: string;
  maxDate?: string;
  presets?: DatePreset[];
  allowPast?: boolean;
  allowFuture?: boolean;
}

export interface SingleSelectFilterConfig {
  options: SelectOption[];
  searchable?: boolean;
  allowClear?: boolean;
}

export interface MultiSelectFilterConfig {
  options: SelectOption[];
  searchable?: boolean;
  maxSelections?: number;
  minSelections?: number;
}

export interface LocationFilterConfig {
  defaultRadius?: number;
  radiusOptions?: number[];
  radiusUnit?: 'miles' | 'km';
  allowMultipleLocations?: boolean;
  maxLocations?: number;
  geocodingProvider?: 'nominatim' | 'google' | 'mapbox';
}

export interface TagsFilterConfig {
  suggestions?: string[];
  maxTags?: number;
  minTags?: number;
  allowCustom?: boolean;
  placeholder?: string;
  categories?: { id: string; label: string; tags: string[] }[];
}

export interface BooleanFilterConfig {
  trueLabel?: string;
  falseLabel?: string;
  defaultValue?: boolean;
}

export interface NestedFilterConfig {
  children: FilterDefinition[];
  collapsible?: boolean;
  defaultExpanded?: boolean;
}

export interface SliderFilterConfig {
  min: number;
  max: number;
  step?: number;
  unit?: string;
  showValue?: boolean;
  marks?: { value: number; label: string }[];
}

export interface ColorFilterConfig {
  colors: { value: string; label: string; hex: string }[];
  allowMultiple?: boolean;
}

export interface TimeRangeFilterConfig {
  minTime?: string;
  maxTime?: string;
  step?: number; // minutes
  format?: '12h' | '24h';
  presets?: { label: string; value: [string, string] }[];
}

export type FilterConfig =
  | TextFilterConfig
  | NumberRangeFilterConfig
  | DateRangeFilterConfig
  | SingleSelectFilterConfig
  | MultiSelectFilterConfig
  | LocationFilterConfig
  | TagsFilterConfig
  | BooleanFilterConfig
  | NestedFilterConfig
  | SliderFilterConfig
  | ColorFilterConfig
  | TimeRangeFilterConfig;

// ============================================
// FILTER DEFINITION
// ============================================

export interface FilterDefinition {
  id: string;
  label: string;
  type: FilterType;
  category: FilterCategory;
  required: boolean;
  displayOrder: number;
  defaultValue?: any;
  helpText?: string;
  config: FilterConfig;
  
  // AI/NLP Support
  semanticDescription: string;
  synonyms: string[];
  exampleValues: string[];
  
  // Validation
  validation?: {
    required?: boolean;
    min?: number;
    max?: number;
    pattern?: string;
    custom?: (value: any) => boolean | string;
  };
  
  // Dependencies
  dependsOn?: {
    filterId: string;
    condition: 'equals' | 'notEquals' | 'contains' | 'exists';
    value?: any;
  };
  
  // Display
  hidden?: boolean;
  disabled?: boolean;
  collapsible?: boolean;
}

// ============================================
// SORT OPTIONS
// ============================================

export interface SortOption {
  field: string;
  direction: 'asc' | 'desc';
  label: string;
}

// ============================================
// DATA SOURCE
// ============================================

export interface DataSource {
  id: string;
  name: string;
  type: 'api' | 'scraper' | 'database';
  priority: number;
  rateLimit?: number;
  enabled?: boolean;
}

// ============================================
// RESULT SCHEMA
// ============================================

export interface ResultField {
  field: string;
  label: string;
  type: 'string' | 'number' | 'date' | 'boolean' | 'array' | 'object';
  sortable: boolean;
  searchable?: boolean;
  filterable?: boolean;
}

// ============================================
// COMPLETE FILTER SCHEMA
// ============================================

export interface FilterSchema {
  useCaseId: string;
  useCaseName: string;
  description: string;
  icon: string;
  
  // Sorting
  defaultSort: { field: string; direction: 'asc' | 'desc' };
  sortOptions: SortOption[];
  
  // Filters
  filters: FilterDefinition[];
  
  // Data Sources
  dataSources: DataSource[];
  
  // Result Schema
  resultSchema: ResultField[];
}

// ============================================
// FILTER VALUES (Runtime)
// ============================================

export interface LocationValue {
  address: string;
  lat: number;
  lng: number;
  radius: number;
  radiusUnit: 'miles' | 'km';
}

export interface DateRangeValue {
  start: string | null;
  end: string | null;
}

export interface NumberRangeValue {
  min: number | null;
  max: number | null;
}

export interface TimeRangeValue {
  start: string | null;
  end: string | null;
}

export type FilterValue =
  | string
  | number
  | boolean
  | string[]
  | NumberRangeValue
  | DateRangeValue
  | TimeRangeValue
  | LocationValue
  | LocationValue[]
  | null;

export type FilterValues = Record<string, FilterValue>;
