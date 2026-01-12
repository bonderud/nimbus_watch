# Filter System Deep Dive

## Core Type Definitions

```typescript
// ============================================
// FILTER SCHEMA TYPES
// ============================================

/**
 * Defines a complete filter configuration for a use case
 */
interface FilterSchema {
  useCaseId: string;
  useCaseName: string;
  description: string;
  icon:  string;
  
  filters: FilterDefinition[];
  dataSources: DataSourceConfig[];
  resultSchema: ResultFieldDefinition[];
  
  // Default sort options
  defaultSort:  { field: string; direction: 'asc' | 'desc' };
  sortOptions: SortOption[];
}

/**
 * Defines a single filter's configuration
 */
interface FilterDefinition {
  // Identity
  id: string;
  label: string;
  type: FilterType;
  
  // Organization
  category: 'basic' | 'advanced' | 'sources' | 'analytics';
  displayOrder?:  number;
  
  // Requirements
  required: boolean;
  defaultValue?: any;
  
  // UI hints
  placeholder?: string;
  helpText?: string;
  icon?: string;
  
  // Type-specific configuration
  config:  FilterTypeConfig;
  
  // For AI agent understanding
  semanticDescription:  string;
  synonyms: string[];
  exampleValues: string[];
  
  // Conditional visibility
  dependsOn?: {
    filterId: string;
    condition:  'equals' | 'notEquals' | 'includes' | 'exists';
    value?: any;
  };
  
  // Validation
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
    customValidator?: string;  // Name of validator function
  };
}

/**
 * All supported filter types
 */
type FilterType =
  | 'text'           // Free text input
  | 'number_range'   // Min/Max numeric range
  | 'date_range'     // Date range picker
  | 'single_select'  // Dropdown/radio selection
  | 'multi_select'   // Checkbox/multi-select
  | 'location'       // Location with radius
  | 'tags'           // Tag/chip input
  | 'boolean'        // Toggle/checkbox
  | 'nested'         // Contains sub-filters
  | 'slider'         // Single value slider
  | 'color'          // Color picker (for some use cases)
  | 'time_range';    // Time of day range

/**
 * Type-specific configuration options
 */
type FilterTypeConfig = 
  | TextFilterConfig
  | NumberRangeFilterConfig
  | DateRangeFilterConfig
  | SelectFilterConfig
  | LocationFilterConfig
  | TagsFilterConfig
  | BooleanFilterConfig
  | NestedFilterConfig
  | SliderFilterConfig
  | TimeRangeFilterConfig;

interface TextFilterConfig {
  maxLength?: number;
  suggestions?: string[];
  allowMultiple?: boolean;  // Comma-separated values
  caseSensitive?: boolean;
}

interface NumberRangeFilterConfig {
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  unitPosition?: 'prefix' | 'suffix';
  formatAs?: 'number' | 'currency' | 'percentage';
  presets?: Array<{ label: string; value: [number, number] }>;
}

interface DateRangeFilterConfig {
  minDate?: string;  // ISO date
  maxDate?: string;
  presets?: Array<{ label: string; value: [number | string, number | string] }>;
  includeTime?: boolean;
  relativeDatesOnly?: boolean;  // Only show "Last X days" type options
}

interface SelectFilterConfig {
  options: Array<{
    value: string;
    label: string;
    icon?: string;
    description?: string;
    disabled?: boolean;
  }>;
  allowCustom?: boolean;
  searchable?: boolean;
  grouped?: boolean;
  groups?: Array<{ label: string; options: string[] }>;  // Group option values
}

interface LocationFilterConfig {
  defaultRadius?: number;
  radiusOptions?: number[];
  radiusUnit?: 'miles' | 'kilometers';
  allowMultipleLocations?: boolean;
  maxLocations?: number;
  includeRemoteOption?: boolean;
  geocodingProvider?: 'google' | 'mapbox' | 'nominatim';
}

interface TagsFilterConfig {
  suggestions?: string[];
  maxTags?: number;
  minTags?: number;
  allowCustom?: boolean;
  categorizedSuggestions?: Record<string, string[]>;
  tagValidation?: 'none' | 'alphanumeric' | 'custom';
}

interface BooleanFilterConfig {
  trueLabel?: string;
  falseLabel?: string;
  displayAs?: 'toggle' | 'checkbox' | 'buttons';
}

interface NestedFilterConfig {
  children:  FilterDefinition[];
  collapsible?: boolean;
  defaultExpanded?: boolean;
}

interface SliderFilterConfig {
  min:  number;
  max: number;
  step: number;
  marks?: Array<{ value: number; label: string }>;
  showValue?: boolean;
}

interface TimeRangeFilterConfig {
  format?: '12h' | '24h';
  step?: number;  // Minutes
  presets?: Array<{ label: string; value: [string, string] }>;  // ['09:00', '17:00']
}

// ============================================
// ACTIVE FILTER STATE
// ============================================

/**
 * Represents the current filter values selected by user
 */
interface ActiveFilters {
  useCaseId: string;
  values: Record<string, any>;
  
  // Metadata
  lastModified: string;
  version: number;  // For optimistic updates
}

/**
 * Specific value types for each filter type
 */
interface FilterValueTypes {
  text: string;
  number_range: { min?:  number; max?: number; includeUnspecified?: boolean };
  date_range: { from?: string; to?: string; preset?: string };
  single_select: string;
  multi_select: string[];
  location: {
    lat?:  number;
    lng?: number;
    name?: string;
    radius:  number;
    includeRemote?: boolean;
  };
  tags: string[];
  boolean: boolean;
  nested: Record<string, any>;
  slider: number;
  time_range: { start?: string; end?: string };
}

// ============================================
// FILTER OPERATIONS
// ============================================

/**
 * Actions that can be performed on filters
 */
interface FilterAction {
  type: 'set' | 'add' | 'remove' | 'clear' | 'reset';
  filterId: string;
  value?:  any;
}

/**
 * Batch filter update
 */
interface FilterUpdate {
  actions: FilterAction[];
  source:  'user' | 'agent' | 'url' | 'saved_search';
  timestamp: string;
}
```

---

## Dynamic Filter Renderer

```typescript
// ============================================
// MAIN RENDERER COMPONENT
// ============================================

// src/components/filters/DynamicFilterRenderer.tsx

import React, { useMemo, useCallback } from 'react';
import { FilterSchema, FilterDefinition, ActiveFilters } from '@/types/filters';
import { useFilterStore } from '@/stores/filterStore';
import { cn } from '@/lib/utils';

// Import all filter type components
import { TextFilter } from './types/TextFilter';
import { NumberRangeFilter } from './types/NumberRangeFilter';
import { DateRangeFilter } from './types/DateRangeFilter';
import { SingleSelectFilter } from './types/SingleSelectFilter';
import { MultiSelectFilter } from './types/MultiSelectFilter';
import { LocationFilter } from './types/LocationFilter';
import { TagsFilter } from './types/TagsFilter';
import { BooleanFilter } from './types/BooleanFilter';
import { NestedFilter } from './types/NestedFilter';
import { SliderFilter } from './types/SliderFilter';
import { TimeRangeFilter } from './types/TimeRangeFilter';

// Filter component registry
const FILTER_COMPONENTS:  Record<string, React.ComponentType<FilterComponentProps>> = {
  text:  TextFilter,
  number_range: NumberRangeFilter,
  date_range: DateRangeFilter,
  single_select: SingleSelectFilter,
  multi_select: MultiSelectFilter,
  location: LocationFilter,
  tags: TagsFilter,
  boolean: BooleanFilter,
  nested: NestedFilter,
  slider: SliderFilter,
  time_range: TimeRangeFilter,
};

// Props for individual filter components
export interface FilterComponentProps<T = any> {
  definition: FilterDefinition;
  value: T | undefined;
  onChange: (value:  T) => void;
  onClear: () => void;
  disabled?: boolean;
  error?: string;
  compact?: boolean;
}

// Main renderer props
interface DynamicFilterRendererProps {
  schema: FilterSchema;
  compact?: boolean;
  showSearch?: boolean;
  className?: string;
}

// Category configuration
const CATEGORY_CONFIG:  Record<string, {
  label: string;
  icon: string;
  defaultExpanded:  boolean;
  description?:  string;
}> = {
  basic: {
    label:  'Filters',
    icon: '🎯',
    defaultExpanded:  true,
  },
  advanced: {
    label: 'Advanced Filters',
    icon: '⚙️',
    defaultExpanded: false,
    description: 'Fine-tune your search with additional criteria',
  },
  sources: {
    label: 'Data Sources',
    icon: '📡',
    defaultExpanded:  false,
    description: 'Choose where to search',
  },
  analytics: {
    label: 'Analytics Filters',
    icon: '📊',
    defaultExpanded: false,
    description: 'Filter based on computed metrics',
  },
};

export function DynamicFilterRenderer({
  schema,
  compact = false,
  showSearch = true,
  className,
}: DynamicFilterRendererProps) {
  // Get filter state from store
  const {
    filterValues,
    expandedSections,
    updateFilter,
    clearFilter,
    clearAllFilters,
    toggleSection,
  } = useFilterStore();

  const values = filterValues[schema.useCaseId] || {};

  // Group filters by category
  const filtersByCategory = useMemo(() => {
    const grouped: Record<string, FilterDefinition[]> = {};
    
    schema.filters.forEach((filter) => {
      const category = filter.category || 'basic';
      if (!grouped[category]) {
        grouped[category] = [];
      }
      grouped[category].push(filter);
    });

    // Sort filters within each category by displayOrder
    Object.keys(grouped).forEach((category) => {
      grouped[category].sort((a, b) => 
        (a.displayOrder || 0) - (b.displayOrder || 0)
      );
    });

    return grouped;
  }, [schema.filters]);

  // Calculate active filter count
  const activeFilterCount = useMemo(() => {
    return Object.entries(values).filter(([_, value]) => {
      if (value === undefined || value === null || value === '') return false;
      if (Array.isArray(value) && value.length === 0) return false;
      if (typeof value === 'object' && Object.keys(value).length === 0) return false;
      return true;
    }).length;
  }, [values]);

  // Check if a filter should be visible based on dependencies
  const isFilterVisible = useCallback((filter: FilterDefinition): boolean => {
    if (! filter.dependsOn) return true;

    const { filterId, condition, value:  expectedValue } = filter.dependsOn;
    const actualValue = values[filterId];

    switch (condition) {
      case 'equals':
        return actualValue === expectedValue;
      case 'notEquals': 
        return actualValue !== expectedValue;
      case 'includes': 
        return Array.isArray(actualValue) && actualValue.includes(expectedValue);
      case 'exists': 
        return actualValue !== undefined && actualValue !== null && actualValue !== '';
      default: 
        return true;
    }
  }, [values]);

  // Handle filter change
  const handleFilterChange = useCallback((filterId: string, value: any) => {
    updateFilter(schema.useCaseId, filterId, value);
  }, [schema.useCaseId, updateFilter]);

  // Handle filter clear
  const handleFilterClear = useCallback((filterId: string) => {
    clearFilter(schema.useCaseId, filterId);
  }, [schema.useCaseId, clearFilter]);

  return (
    <div className={cn('filter-panel', compact && 'filter-panel--compact', className)}>
      {/* Header */}
      <div className="filter-panel__header">
        <div className="filter-panel__title">
          <span className="filter-panel__icon">{schema.icon}</span>
          <h2>{schema.useCaseName}</h2>
          {activeFilterCount > 0 && (
            <span className="filter-panel__badge">{activeFilterCount}</span>
          )}
        </div>
        
        {activeFilterCount > 0 && (
          <button
            onClick={() => clearAllFilters(schema.useCaseId)}
            className="filter-panel__clear-all"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Filter sections */}
      <div className="filter-panel__sections">
        {Object.entries(filtersByCategory).map(([category, filters]) => {
          const config = CATEGORY_CONFIG[category] || {
            label: category,
            icon: '📋',
            defaultExpanded: true,
          };
          
          const isExpanded = expandedSections[category] ??  config.defaultExpanded;
          const visibleFilters = filters.filter(isFilterVisible);
          
          if (visibleFilters.length === 0) return null;

          const activeInSection = visibleFilters.filter(
            (f) => values[f.id] !== undefined && values[f.id] !== null
          ).length;

          return (
            <FilterSection
              key={category}
              category={category}
              config={config}
              filters={visibleFilters}
              values={values}
              isExpanded={isExpanded}
              activeCount={activeInSection}
              onToggle={() => toggleSection(category)}
              onChange={handleFilterChange}
              onClear={handleFilterClear}
              compact={compact}
            />
          );
        })}
      </div>

      {/* Search button */}
      {showSearch && (
        <div className="filter-panel__actions">
          <SearchButton schema={schema} values={values} />
        </div>
      )}
    </div>
  );
}

// ============================================
// FILTER SECTION COMPONENT
// ============================================

interface FilterSectionProps {
  category: string;
  config: {
    label: string;
    icon: string;
    description?: string;
  };
  filters: FilterDefinition[];
  values: Record<string, any>;
  isExpanded: boolean;
  activeCount:  number;
  onToggle:  () => void;
  onChange:  (filterId: string, value: any) => void;
  onClear: (filterId: string) => void;
  compact?: boolean;
}

function FilterSection({
  category,
  config,
  filters,
  values,
  isExpanded,
  activeCount,
  onToggle,
  onChange,
  onClear,
  compact,
}: FilterSectionProps) {
  return (
    <div className={cn('filter-section', isExpanded && 'filter-section--expanded')}>
      {/* Section header */}
      <button
        className="filter-section__header"
        onClick={onToggle}
        aria-expanded={isExpanded}
      >
        <div className="filter-section__title">
          <span className="filter-section__icon">{config.icon}</span>
          <span className="filter-section__label">{config.label}</span>
          {activeCount > 0 && (
            <span className="filter-section__active-badge">
              {activeCount} active
            </span>
          )}
        </div>
        <ChevronIcon className={cn(
          'filter-section__chevron',
          isExpanded && 'filter-section__chevron--expanded'
        )} />
      </button>

      {/* Section content */}
      {isExpanded && (
        <div className="filter-section__content">
          {config.description && (
            <p className="filter-section__description">{config.description}</p>
          )}
          
          <div className="filter-section__filters">
            {filters.map((filter) => (
              <FilterField
                key={filter.id}
                definition={filter}
                value={values[filter.id]}
                onChange={(value) => onChange(filter. id, value)}
                onClear={() => onClear(filter.id)}
                compact={compact}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================
// INDIVIDUAL FILTER FIELD
// ============================================

interface FilterFieldProps {
  definition: FilterDefinition;
  value: any;
  onChange: (value: any) => void;
  onClear: () => void;
  compact?: boolean;
}

function FilterField({
  definition,
  value,
  onChange,
  onClear,
  compact,
}:  FilterFieldProps) {
  const FilterComponent = FILTER_COMPONENTS[definition.type];

  if (! FilterComponent) {
    console.warn(`Unknown filter type: ${definition.type}`);
    return null;
  }

  const hasValue = value !== undefined && value !== null && value !== '' &&
    !(Array.isArray(value) && value.length === 0);

  return (
    <div className={cn(
      'filter-field',
      hasValue && 'filter-field--has-value',
      definition.required && 'filter-field--required'
    )}>
      {/* Label row */}
      <div className="filter-field__header">
        <label className="filter-field__label" htmlFor={definition.id}>
          {definition.icon && (
            <span className="filter-field__icon">{definition.icon}</span>
          )}
          {definition.label}
          {definition.required && (
            <span className="filter-field__required-mark">*</span>
          )}
        </label>
        
        {hasValue && (
          <button
            className="filter-field__clear"
            onClick={onClear}
            aria-label={`Clear ${definition.label}`}
          >
            Clear
          </button>
        )}
      </div>

      {/* Help text */}
      {definition. helpText && ! compact && (
        <p className="filter-field__help">{definition.helpText}</p>
      )}

      {/* Filter component */}
      <div className="filter-field__input">
        <FilterComponent
          definition={definition}
          value={value}
          onChange={onChange}
          onClear={onClear}
          compact={compact}
        />
      </div>
    </div>
  );
}
```

---

## Filter Type Implementations

```typescript
// ============================================
// NUMBER RANGE FILTER
// ============================================

// src/components/filters/types/NumberRangeFilter.tsx

import React, { useState, useCallback } from 'react';
import { FilterComponentProps } from '../DynamicFilterRenderer';
import { NumberRangeFilterConfig } from '@/types/filters';
import { DualRangeSlider } from '@/components/ui/DualRangeSlider';
import { formatNumber, formatCurrency } from '@/lib/formatters';

interface NumberRangeValue {
  min?: number;
  max?: number;
  includeUnspecified?: boolean;
}

export function NumberRangeFilter({
  definition,
  value,
  onChange,
  compact,
}: FilterComponentProps<NumberRangeValue>) {
  const config = definition.config as NumberRangeFilterConfig;
  const currentValue:  NumberRangeValue = value || {};
  
  // Local state for input fields (allows typing incomplete numbers)
  const [localMin, setLocalMin] = useState<string>(
    currentValue.min?. toString() || ''
  );
  const [localMax, setLocalMax] = useState<string>(
    currentValue.max?.toString() || ''
  );

  // Format value for display
  const formatValue = useCallback((num: number | undefined) => {
    if (num === undefined) return '';
    
    switch (config.formatAs) {
      case 'currency':
        return formatCurrency(num);
      case 'percentage':
        return `${num}%`;
      default:
        return formatNumber(num);
    }
  }, [config.formatAs]);

  // Handle min change
  const handleMinChange = useCallback((input: string) => {
    setLocalMin(input);
    const num = parseFloat(input);
    if (!isNaN(num) || input === '') {
      onChange({
        ...currentValue,
        min: input === '' ? undefined : num,
      });
    }
  }, [currentValue, onChange]);

  // Handle max change
  const handleMaxChange = useCallback((input: string) => {
    setLocalMax(input);
    const num = parseFloat(input);
    if (!isNaN(num) || input === '') {
      onChange({
        ...currentValue,
        max: input === '' ? undefined : num,
      });
    }
  }, [currentValue, onChange]);

  // Handle preset selection
  const handlePresetClick = useCallback((preset: { label: string; value: [number, number] }) => {
    setLocalMin(preset.value[0].toString());
    setLocalMax(preset.value[1].toString());
    onChange({
      ... currentValue,
      min: preset.value[0],
      max: preset.value[1],
    });
  }, [currentValue, onChange]);

  // Handle slider change
  const handleSliderChange = useCallback(([min, max]: [number, number]) => {
    setLocalMin(min.toString());
    setLocalMax(max.toString());
    onChange({
      ...currentValue,
      min,
      max,
    });
  }, [currentValue, onChange]);

  // Check if a preset is active
  const isPresetActive = useCallback((preset: { value: [number, number] }) => {
    return currentValue.min === preset.value[0] && currentValue.max === preset.value[1];
  }, [currentValue]);

  return (
    <div className="number-range-filter">
      {/* Presets (if available) */}
      {config.presets && config.presets.length > 0 && (
        <div className="number-range-filter__presets">
          {config.presets.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => handlePresetClick(preset)}
              className={cn(
                'number-range-filter__preset',
                isPresetActive(preset) && 'number-range-filter__preset--active'
              )}
            >
              {preset.label}
            </button>
          ))}
        </div>
      )}

      {/* Manual inputs */}
      <div className="number-range-filter__inputs">
        <div className="number-range-filter__input-group">
          <label htmlFor={`${definition.id}-min`}>Min</label>
          <div className="number-range-filter__input-wrapper">
            {config.unitPosition === 'prefix' && config.unit && (
              <span className="number-range-filter__unit">{config.unit}</span>
            )}
            <input
              id={`${definition.id}-min`}
              type="number"
              value={localMin}
              onChange={(e) => handleMinChange(e.target.value)}
              min={config.min}
              max={config.max}
              step={config.step}
              placeholder={config.min?. toString() || 'Any'}
              className="number-range-filter__input"
            />
            {config.unitPosition !== 'prefix' && config.unit && (
              <span className="number-range-filter__unit">{config.unit}</span>
            )}
          </div>
        </div>

        <span className="number-range-filter__separator">to</span>

        <div className="number-range-filter__input-group">
          <label htmlFor={`${definition.id}-max`}>Max</label>
          <div className="number-range-filter__input-wrapper">
            {config.unitPosition === 'prefix' && config.unit && (
              <span className="number-range-filter__unit">{config.unit}</span>
            )}
            <input
              id={`${definition.id}-max`}
              type="number"
              value={localMax}
              onChange={(e) => handleMaxChange(e.target.value)}
              min={config.min}
              max={config.max}
              step={config.step}
              placeholder={config.max?. toString() || 'Any'}
              className="number-range-filter__input"
            />
            {config.unitPosition !== 'prefix' && config.unit && (
              <span className="number-range-filter__unit">{config.unit}</span>
            )}
          </div>
        </div>
      </div>

      {/* Visual slider */}
      {! compact && config.min !== undefined && config.max !== undefined && (
        <DualRangeSlider
          min={config.min}
          max={config.max}
          step={config.step || 1}
          values={[
            currentValue.min ??  config.min,
            currentValue. max ?? config.max,
          ]}
          onChange={handleSliderChange}
          formatLabel={formatValue}
          className="number-range-filter__slider"
        />
      )}

      {/* Include unspecified option */}
      {definition.id. includes('salary') && (
        <label className="number-range-filter__checkbox">
          <input
            type="checkbox"
            checked={currentValue.includeUnspecified ??  true}
            onChange={(e) => onChange({
              ...currentValue,
              includeUnspecified: e.target.checked,
            })}
          />
          <span>Include listings without {definition.label. toLowerCase()} listed</span>
        </label>
      )}
    </div>
  );
}

// ============================================
// LOCATION FILTER
// ============================================

// src/components/filters/types/LocationFilter.tsx

import React, { useState, useCallback, useEffect } from 'react';
import { FilterComponentProps } from '../DynamicFilterRenderer';
import { LocationFilterConfig } from '@/types/filters';
import { useDebounce } from '@/hooks/useDebounce';
import { geocodeSearch, reverseGeocode, LocationSuggestion } from '@/lib/geocoding';
import { MiniMap } from '@/components/ui/MiniMap';

interface LocationValue {
  lat?: number;
  lng?: number;
  name?: string;
  radius:  number;
  includeRemote?: boolean;
}

export function LocationFilter({
  definition,
  value,
  onChange,
  compact,
}: FilterComponentProps<LocationValue>) {
  const config = definition.config as LocationFilterConfig;
  const currentValue:  LocationValue = value || { radius: config.defaultRadius || 25 };

  // Local state
  const [searchQuery, setSearchQuery] = useState(currentValue.name || '');
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  // Debounce search query
  const debouncedQuery = useDebounce(searchQuery, 300);

  // Fetch suggestions when query changes
  useEffect(() => {
    if (debouncedQuery.length < 2) {
      setSuggestions([]);
      return;
    }

    const fetchSuggestions = async () => {
      setIsSearching(true);
      try {
        const results = await geocodeSearch(debouncedQuery, {
          provider: config.geocodingProvider || 'nominatim',
        });
        setSuggestions(results);
      } catch (error) {
        console.error('Geocoding error:', error);
        setSuggestions([]);
      } finally {
        setIsSearching(false);
      }
    };

    fetchSuggestions();
  }, [debouncedQuery, config.geocodingProvider]);

  // Handle location selection
  const handleSelectLocation = useCallback((location: LocationSuggestion) => {
    onChange({
      ...currentValue,
      lat: location.lat,
      lng: location.lng,
      name: location.name,
    });
    setSearchQuery(location.name);
    setSuggestions([]);
    setIsFocused(false);
  }, [currentValue, onChange]);

  // Handle "Use my location"
  const handleUseCurrentLocation = useCallback(async () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    setIsSearching(true);
    
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position. coords;
        
        try {
          const name = await reverseGeocode(latitude, longitude);
          onChange({
            ...currentValue,
            lat: latitude,
            lng: longitude,
            name:  name || 'Current Location',
          });
          setSearchQuery(name || 'Current Location');
        } catch (error) {
          onChange({
            ...currentValue,
            lat: latitude,
            lng: longitude,
            name: 'Current Location',
          });
          setSearchQuery('Current Location');
        }
        
        setIsSearching(false);
      },
      (error) => {
        console.error('Geolocation error:', error);
        alert('Unable to get your location. Please enter it manually.');
        setIsSearching(false);
      }
    );
  }, [currentValue, onChange]);

  // Handle radius change
  const handleRadiusChange = useCallback((radius: number) => {
    onChange({
      ...currentValue,
      radius,
    });
  }, [currentValue, onChange]);

  // Handle remote toggle
  const handleRemoteToggle = useCallback((includeRemote: boolean) => {
    onChange({
      ... currentValue,
      includeRemote,
    });
  }, [currentValue, onChange]);

  return (
    <div className="location-filter">
      {/* Search input */}
      <div className="location-filter__search">
        <div className="location-filter__input-wrapper">
          <MapPinIcon className="location-filter__input-icon" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setTimeout(() => setIsFocused(false), 200)}
            placeholder="Enter city, state, or zip code"
            className="location-filter__input"
          />
          {isSearching && <Spinner className="location-filter__spinner" />}
        </div>

        {/* Suggestions dropdown */}
        {isFocused && suggestions.length > 0 && (
          <ul className="location-filter__suggestions">
            {suggestions.map((suggestion, index) => (
              <li
                key={`${suggestion.lat}-${suggestion. lng}-${index}`}
                onClick={() => handleSelectLocation(suggestion)}
                className="location-filter__suggestion"
              >
                <MapPinIcon className="location-filter__suggestion-icon" />
                <span>{suggestion.name}</span>