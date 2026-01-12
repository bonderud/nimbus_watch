// Market Temperature Gauge Component

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

type Temperature = 'hot' | 'warm' | 'cool' | 'cold';

interface MarketGaugeProps {
  temperature: Temperature;
  metric: string;
  value: number;
  context: string;
}

const configs: Record<Temperature, { color: string; emoji: string; label: string }> = {
  hot: { color: '#ef4444', emoji: '🔥', label: 'Hot Market' },
  warm: { color: '#f59e0b', emoji: '☀️', label: 'Warm Market' },
  cool: { color: '#3b82f6', emoji: '❄️', label: 'Cool Market' },
  cold: { color: '#6366f1', emoji: '🧊', label: 'Cold Market' },
};

const positions: Record<Temperature, number> = {
  hot: 90,
  warm: 65,
  cool: 35,
  cold: 10,
};

export function MarketGauge({
  temperature,
  metric,
  value,
  context,
}: MarketGaugeProps) {
  const config = configs[temperature];
  const position = positions[temperature];

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <span className="text-2xl">{config.emoji}</span>
          <span>{config.label}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Gauge bar */}
        <div className="space-y-2">
          <div className="relative h-4 bg-gradient-to-r from-indigo-500 via-yellow-500 to-red-500 rounded-full overflow-hidden">
            {/* Indicator */}
            <div
              className="absolute top-0 bottom-0 w-1 bg-foreground transform -translate-x-1/2 rounded-full shadow-lg"
              style={{ left: `${position}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Cold</span>
            <span>Hot</span>
          </div>
        </div>

        {/* Metric display */}
        <div className="text-center">
          <div 
            className="text-4xl font-bold"
            style={{ color: config.color }}
          >
            {value}
          </div>
          <div className="text-sm text-muted-foreground">{metric}</div>
        </div>

        {/* Context */}
        <p className="text-sm text-muted-foreground text-center">
          {context}
        </p>
      </CardContent>
    </Card>
  );
}
