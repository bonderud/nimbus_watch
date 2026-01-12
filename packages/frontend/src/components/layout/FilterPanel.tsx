import { useFilterStore } from '@/stores/filterStore';
import { getSchema, getFiltersByCategory } from '@nimbus-watch/shared';
import { DynamicFilterField } from '@/components/filters/DynamicFilterField';

export function FilterPanel() {
  const { activeUseCase, filters, clearFilters } = useFilterStore();
  const schema = getSchema(activeUseCase);

  if (!schema) {
    return (
      <div className="rounded-lg border border-border bg-card p-4">
        <p className="text-muted-foreground">Select a use case to see filters</p>
      </div>
    );
  }

  const basicFilters = getFiltersByCategory(activeUseCase, 'basic');
  const advancedFilters = getFiltersByCategory(activeUseCase, 'advanced');
  const sourceFilters = getFiltersByCategory(activeUseCase, 'sources');

  const activeFilterCount = Object.keys(filters).length;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Filters</h2>
        {activeFilterCount > 0 && (
          <button
            onClick={clearFilters}
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Clear all ({activeFilterCount})
          </button>
        )}
      </div>

      {/* Basic Filters */}
      <div className="rounded-lg border border-border bg-card p-4">
        <h3 className="mb-3 text-sm font-medium text-muted-foreground">Basic Filters</h3>
        <div className="space-y-4">
          {basicFilters.map((filter) => (
            <DynamicFilterField key={filter.id} filter={filter} />
          ))}
        </div>
      </div>

      {/* Advanced Filters */}
      {advancedFilters.length > 0 && (
        <details className="rounded-lg border border-border bg-card">
          <summary className="cursor-pointer p-4 text-sm font-medium text-muted-foreground hover:text-foreground">
            Advanced Filters ({advancedFilters.length})
          </summary>
          <div className="border-t border-border p-4">
            <div className="space-y-4">
              {advancedFilters.map((filter) => (
                <DynamicFilterField key={filter.id} filter={filter} />
              ))}
            </div>
          </div>
        </details>
      )}

      {/* Source Filters */}
      {sourceFilters.length > 0 && (
        <div className="rounded-lg border border-border bg-card p-4">
          <h3 className="mb-3 text-sm font-medium text-muted-foreground">Data Sources</h3>
          <div className="space-y-4">
            {sourceFilters.map((filter) => (
              <DynamicFilterField key={filter.id} filter={filter} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
