import { FilterDefinition, TimeRangeFilterConfig } from '@nimbus-watch/shared';

interface TimeRangeFilterProps {
  filter: FilterDefinition;
  value: unknown;
  onChange: (value: unknown) => void;
}

interface TimeRangeValue {
  start?: string;
  end?: string;
}

export function TimeRangeFilter({ filter, value, onChange }: TimeRangeFilterProps) {
  const config = filter.config as TimeRangeFilterConfig;
  const timeValue = (value as TimeRangeValue) || {};

  const handleStartChange = (start: string) => {
    onChange({ ...timeValue, start });
  };

  const handleEndChange = (end: string) => {
    onChange({ ...timeValue, end });
  };

  const handlePresetClick = (presetValue: [string, string]) => {
    onChange({ start: presetValue[0], end: presetValue[1] });
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input
          type="time"
          value={timeValue.start || ''}
          onChange={(e) => handleStartChange(e.target.value)}
          step={config.step ? config.step * 60 : undefined}
          className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
        <span className="flex items-center text-muted-foreground">to</span>
        <input
          type="time"
          value={timeValue.end || ''}
          onChange={(e) => handleEndChange(e.target.value)}
          step={config.step ? config.step * 60 : undefined}
          className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>
      {config.presets && config.presets.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {config.presets.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => handlePresetClick(preset.value)}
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
