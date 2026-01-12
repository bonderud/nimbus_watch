import { FilterDefinition, BooleanFilterConfig } from '@nimbus-watch/shared';

interface BooleanFilterProps {
  filter: FilterDefinition;
  value: unknown;
  onChange: (value: unknown) => void;
}

export function BooleanFilter({ filter, value, onChange }: BooleanFilterProps) {
  const config = filter.config as BooleanFilterConfig;
  const boolValue = value as boolean | undefined;

  return (
    <label className="flex cursor-pointer items-center gap-2">
      <input
        type="checkbox"
        checked={boolValue || false}
        onChange={(e) => onChange(e.target.checked ? true : undefined)}
        className="h-4 w-4 rounded border-input"
      />
      <span className="text-sm">
        {boolValue ? config.trueLabel : config.falseLabel}
      </span>
    </label>
  );
}
