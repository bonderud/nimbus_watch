import { FilterDefinition, SingleSelectFilterConfig } from '@nimbus-watch/shared';

interface SingleSelectFilterProps {
  filter: FilterDefinition;
  value: unknown;
  onChange: (value: unknown) => void;
}

export function SingleSelectFilter({ filter, value, onChange }: SingleSelectFilterProps) {
  const config = filter.config as SingleSelectFilterConfig;

  return (
    <select
      value={(value as string) || ''}
      onChange={(e) => onChange(e.target.value || undefined)}
      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
    >
      <option value="">Select {filter.label.toLowerCase()}...</option>
      {config.options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.icon ? `${option.icon} ` : ''}{option.label}
        </option>
      ))}
    </select>
  );
}
