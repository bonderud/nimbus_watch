import { FilterDefinition, DateRangeFilterConfig, DatePreset } from '@nimbus-watch/shared';

interface DateRangeFilterProps {
  filter: FilterDefinition;
  value: unknown;
  onChange: (value: unknown) => void;
}

interface DateRangeValue {
  start?: string;
  end?: string;
}

export function DateRangeFilter({ filter, value, onChange }: DateRangeFilterProps) {
  const config = filter.config as DateRangeFilterConfig;
  const dateValue = (value as DateRangeValue) || {};

  const handleStartChange = (start: string) => {
    onChange({ ...dateValue, start });
  };

  const handleEndChange = (end: string) => {
    onChange({ ...dateValue, end });
  };

  const handlePresetClick = (preset: DatePreset) => {
    // Convert days from now to actual dates
    const today = new Date();
    const getDateFromDays = (days: number): string => {
      const date = new Date(today);
      date.setDate(date.getDate() + days);
      return date.toISOString().split('T')[0]!;
    };
    onChange({ 
      start: getDateFromDays(preset.value[0]), 
      end: getDateFromDays(preset.value[1]) 
    });
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <div className="flex-1">
          <input
            type="date"
            value={dateValue.start || ''}
            onChange={(e) => handleStartChange(e.target.value)}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <span className="flex items-center text-muted-foreground">to</span>
        <div className="flex-1">
          <input
            type="date"
            value={dateValue.end || ''}
            onChange={(e) => handleEndChange(e.target.value)}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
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
