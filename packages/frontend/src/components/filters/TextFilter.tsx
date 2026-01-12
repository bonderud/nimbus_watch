import { FilterDefinition, TextFilterConfig } from '@nimbus-watch/shared';

interface TextFilterProps {
  filter: FilterDefinition;
  value: unknown;
  onChange: (value: unknown) => void;
}

export function TextFilter({ filter, value, onChange }: TextFilterProps) {
  const config = filter.config as TextFilterConfig;

  return (
    <input
      type="text"
      value={(value as string) || ''}
      onChange={(e) => onChange(e.target.value)}
      placeholder={config.placeholder}
      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
    />
  );
}
