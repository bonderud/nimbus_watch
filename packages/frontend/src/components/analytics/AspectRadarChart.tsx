// Aspect Radar Chart Component

import React from 'react';
import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Legend,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { COLORS } from './chartUtils';

interface AspectRadarChartProps {
  data: {
    aspect: string;
    score: number;
    benchmark?: number;
  }[];
  title: string;
}

export function AspectRadarChart({ data, title }: AspectRadarChartProps) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <RadarChart data={data}>
            <PolarGrid className="stroke-muted" />
            <PolarAngleAxis 
              dataKey="aspect" 
              className="text-muted-foreground"
              tick={{ fontSize: 12 }}
            />
            <PolarRadiusAxis 
              angle={30} 
              domain={[0, 5]} 
              className="text-muted-foreground"
            />
            <Radar
              name="Score"
              dataKey="score"
              stroke={COLORS.primary}
              fill={COLORS.primary}
              fillOpacity={0.5}
            />
            {data[0]?.benchmark !== undefined && (
              <Radar
                name="Area Average"
                dataKey="benchmark"
                stroke={COLORS.neutral}
                fill={COLORS.neutral}
                fillOpacity={0.2}
              />
            )}
            <Legend />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--popover))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '6px',
              }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
