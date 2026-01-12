import { FilterDefinition, MultiSelectFilterConfig } from '@nimbus-watch/shared';
import { useState } from 'react';

interface MultiSelectFilterProps {
  filter: FilterDefinition;
  value: unknown;
  onChange: (value: unknown) => void;
}

export function MultiSelectFilter({ filter, value, onChange }: MultiSelectFilterProps) {
  const config = filter.config as MultiSelectFilterConfig;
  const selectedValues = (value as string[]) || [];
  const [searchTerm, setSearchTerm] = useState('');

  const toggleOption = (optionValue: string) => {
    if (selectedValues.includes(optionValue)) {
      onChange(selectedValues.filter((v) => v !== optionValue));
    } else {
      onChange([...selectedValues, optionValue]);
    }
  };

  const filteredOptions = config.searchable && searchTerm
    ? config.options.filter((opt) =>
        opt.label.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : config.options;

  return (
    <div className="space-y-2">
      {config.searchable && (
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search..."
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
      )}
      <div className="max-h-48 space-y-1 overflow-y-auto rounded-md border border-border p-2">
        {filteredOptions.map((option) => (
          <label
            key={option.value}
            className="flex cursor-pointer items-center gap-2 rounded px-2 py-1 hover:bg-accent"
          >
            <input
              type="checkbox"
              checked={selectedValues.includes(option.value)}
              onChange={() => toggleOption(option.value)}
              className="h-4 w-4 rounded border-input"
            />
            <span className="text-sm">
              {option.icon && <span className="mr-1">{option.icon}</span>}
              {option.label}
            </span>
          </label>
        ))}
      </div>
      {selectedValues.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {selectedValues.map((val) => {
            const option = config.options.find((o) => o.value === val);
            return (
              <span
                key={val}
                className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary"
              >
                {option?.icon && <span>{option.icon}</span>}
                {option?.label || val}
                <button
                  type="button"
                  onClick={() => toggleOption(val)}
                  className="ml-1 hover:text-destructive"
                >
                  ×
                </button>
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}
