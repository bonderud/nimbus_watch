import { FilterDefinition, NumberRangeFilterConfig } from '@nimbus-watch/shared';

interface NumberRangeFilterProps {
  filter: FilterDefinition;
  value: unknown;
  onChange: (value: unknown) => void;
}

interface RangeValue {
  min?: number;
  max?: number;
}

export function NumberRangeFilter({ filter, value, onChange }: NumberRangeFilterProps) {
  const config = filter.config as NumberRangeFilterConfig;
  const rangeValue = (value as RangeValue) || {};

  const handleMinChange = (min: string) => {
    const numValue = min ? Number(min) : undefined;
    onChange({ ...rangeValue, min: numValue });
  };

  const handleMaxChange = (max: string) => {
    const numValue = max ? Number(max) : undefined;
    onChange({ ...rangeValue, max: numValue });
  };

  const handlePresetClick = (preset: { min?: number; max?: number }) => {
    onChange({ min: preset.min, max: preset.max });
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <div className="flex-1">
          <input
            type="number"
            value={rangeValue.min ?? ''}
            onChange={(e) => handleMinChange(e.target.value)}
            placeholder={`Min${config.prefix ? ` (${config.prefix})` : ''}`}
            min={config.min}
            max={config.max}
            step={config.step}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <span className="flex items-center text-muted-foreground">to</span>
        <div className="flex-1">
          <input
            type="number"
            value={rangeValue.max ?? ''}
            onChange={(e) => handleMaxChange(e.target.value)}
            placeholder={`Max${config.suffix ? ` ${config.suffix}` : ''}`}
            min={config.min}
            max={config.max}
            step={config.step}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>
      {config.presets && config.presets.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {config.presets.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => handlePresetClick(preset)}
              className="rounded-full bg-secondary px-2 py-1 text-xs text-secondary-foreground hover:bg-secondary/80"
            >
              {preset.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
