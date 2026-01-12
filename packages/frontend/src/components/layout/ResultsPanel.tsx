import { useFilterStore } from '@/stores/filterStore';
import { getSchema } from '@nimbus-watch/shared';

export function ResultsPanel() {
  const { activeUseCase, filters } = useFilterStore();
  const schema = getSchema(activeUseCase);

  if (!schema) {
    return (
      <div className="flex h-64 items-center justify-center rounded-lg border border-border bg-card">
        <p className="text-muted-foreground">Select a use case to start searching</p>
      </div>
    );
  }

  const activeFilters = Object.entries(filters).filter(([, value]) => 
    value !== undefined && value !== '' && 
    (Array.isArray(value) ? value.length > 0 : true)
  );

  return (
    <div className="space-y-4">
      {/* Results Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">{schema.useCaseName} Results</h2>
          <p className="text-sm text-muted-foreground">
            {activeFilters.length > 0 
              ? `${activeFilters.length} filter${activeFilters.length > 1 ? 's' : ''} applied`
              : 'No filters applied'
            }
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select className="rounded-md border border-input bg-background px-3 py-2 text-sm">
            {schema.sortOptions.map((option) => (
              <option key={`${option.field}-${option.direction}`} value={`${option.field}-${option.direction}`}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Active Filters Display */}
      {activeFilters.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {activeFilters.map(([key, value]) => (
            <span 
              key={key}
              className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-sm text-primary"
            >
              <span className="font-medium">{key}:</span>
              <span>{Array.isArray(value) ? value.join(', ') : String(value)}</span>
            </span>
          ))}
        </div>
      )}

      {/* Results Grid Placeholder */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="rounded-lg border border-border bg-card p-4">
            <div className="mb-3 h-4 w-3/4 animate-pulse rounded bg-muted" />
            <div className="mb-2 h-3 w-1/2 animate-pulse rounded bg-muted" />
            <div className="h-3 w-full animate-pulse rounded bg-muted" />
            <div className="mt-3 h-3 w-2/3 animate-pulse rounded bg-muted" />
          </div>
        ))}
      </div>

      {/* Empty State */}
      {activeFilters.length === 0 && (
        <div className="mt-8 text-center">
          <p className="text-muted-foreground">
            Use the filters on the left or ask the AI assistant to refine your search
          </p>
        </div>
      )}
    </div>
  );
}
