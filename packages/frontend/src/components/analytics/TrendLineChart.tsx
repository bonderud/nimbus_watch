// Trend Line Chart Component

import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { COLORS, CHART_MARGINS, calculateTrendLine } from './chartUtils';

interface TrendLineChartProps {
  data: { date: string; value: number }[];
  title: string;
  valueLabel: string;
  color?: string;
  showTrend?: boolean;
}

export function TrendLineChart({
  data,
  title,
  valueLabel,
  color = COLORS.primary,
  showTrend = true,
}: TrendLineChartProps) {
  const trendData = showTrend ? calculateTrendLine(data) : null;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={data} margin={CHART_MARGINS}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 12 }} 
              className="text-muted-foreground"
            />
            <YAxis className="text-muted-foreground" />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--popover))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '6px',
              }}
            />
            <Line
              type="monotone"
              dataKey="value"
              name={valueLabel}
              stroke={color}
              strokeWidth={2}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
            {trendData && (
              <Line
                type="linear"
                data={trendData}
                dataKey="value"
                name="Trend"
                stroke={COLORS.accent}
                strokeDasharray="5 5"
                dot={false}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
