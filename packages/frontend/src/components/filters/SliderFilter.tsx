import { FilterDefinition, SliderFilterConfig } from '@nimbus-watch/shared';

interface SliderFilterProps {
  filter: FilterDefinition;
  value: unknown;
  onChange: (value: unknown) => void;
}

export function SliderFilter({ filter, value, onChange }: SliderFilterProps) {
  const config = filter.config as SliderFilterConfig;
  const sliderValue = (value as number) ?? config.min;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">
          {config.unit ? `${sliderValue} ${config.unit}` : sliderValue}
        </span>
      </div>
      <input
        type="range"
        min={config.min}
        max={config.max}
        step={config.step}
        value={sliderValue}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full"
      />
      {config.marks && (
        <div className="flex justify-between">
          {config.marks.map((mark) => (
            <span key={mark.value} className="text-xs text-muted-foreground">
              {mark.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
