import { FilterDefinition, TagsFilterConfig } from '@nimbus-watch/shared';
import { useState } from 'react';

interface TagsFilterProps {
  filter: FilterDefinition;
  value: unknown;
  onChange: (value: unknown) => void;
}

export function TagsFilter({ filter, value, onChange }: TagsFilterProps) {
  const config = filter.config as TagsFilterConfig;
  const tags = (value as string[]) || [];
  const [inputValue, setInputValue] = useState('');

  const addTag = (tag: string) => {
    const trimmedTag = tag.trim();
    if (trimmedTag && !tags.includes(trimmedTag)) {
      if (!config.maxTags || tags.length < config.maxTags) {
        onChange([...tags, trimmedTag]);
      }
    }
    setInputValue('');
  };

  const removeTag = (tagToRemove: string) => {
    onChange(tags.filter((t) => t !== tagToRemove));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(inputValue);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1">
        {tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary"
          >
            {tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              className="ml-1 hover:text-destructive"
            >
              ×
            </button>
          </span>
        ))}
      </div>
      <input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => inputValue && addTag(inputValue)}
        placeholder={config.placeholder || 'Type and press Enter'}
        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
      />
      {config.suggestions && config.suggestions.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {config.suggestions
            .filter((s) => !tags.includes(s))
            .slice(0, 5)
            .map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => addTag(suggestion)}
                className="rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground hover:bg-secondary/80"
              >
                + {suggestion}
              </button>
            ))}
        </div>
      )}
    </div>
  );
}
