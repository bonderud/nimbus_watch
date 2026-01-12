import { FilterDefinition } from '@nimbus-watch/shared';
import { useFilterStore } from '@/stores/filterStore';

// Filter component registry
import { TextFilter } from './TextFilter';
import { NumberRangeFilter } from './NumberRangeFilter';
import { DateRangeFilter } from './DateRangeFilter';
import { SingleSelectFilter } from './SingleSelectFilter';
import { MultiSelectFilter } from './MultiSelectFilter';
import { LocationFilter } from './LocationFilter';
import { TagsFilter } from './TagsFilter';
import { BooleanFilter } from './BooleanFilter';
import { SliderFilter } from './SliderFilter';
import { TimeRangeFilter } from './TimeRangeFilter';

interface DynamicFilterFieldProps {
  filter: FilterDefinition;
}

const filterRegistry: Record<string, React.ComponentType<{ filter: FilterDefinition; value: unknown; onChange: (value: unknown) => void }>> = {
  text: TextFilter,
  number_range: NumberRangeFilter,
  date_range: DateRangeFilter,
  single_select: SingleSelectFilter,
  multi_select: MultiSelectFilter,
  location: LocationFilter,
  tags: TagsFilter,
  boolean: BooleanFilter,
  slider: SliderFilter,
  time_range: TimeRangeFilter,
};

export function DynamicFilterField({ filter }: DynamicFilterFieldProps) {
  const { filters, setFilter } = useFilterStore();
  const value = filters[filter.id];

  const FilterComponent = filterRegistry[filter.type];

  if (!FilterComponent) {
    return (
      <div className="text-sm text-muted-foreground">
        Unknown filter type: {filter.type}
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium">
        {filter.label}
        {filter.required && <span className="ml-1 text-destructive">*</span>}
      </label>
      <FilterComponent
        filter={filter}
        value={value}
        onChange={(newValue) => setFilter(filter.id, newValue)}
      />
    </div>
  );
}
