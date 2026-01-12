// Salary Distribution Chart Component

import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { COLORS, CHART_MARGINS, formatCurrency } from './chartUtils';

interface SalaryDistributionChartProps {
  data: { range: string; count: number }[];
  targetRange?: { min: number; max: number };
  median?: number;
  title?: string;
}

export function SalaryDistributionChart({
  data,
  targetRange,
  median,
  title = 'Salary Distribution',
}: SalaryDistributionChartProps) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data} margin={CHART_MARGINS}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis 
              dataKey="range" 
              tick={{ fontSize: 12 }} 
              className="text-muted-foreground"
            />
            <YAxis className="text-muted-foreground" />
            <Tooltip
              formatter={(value: number) => [`${value} jobs`, 'Count']}
              contentStyle={{
                backgroundColor: 'hsl(var(--popover))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '6px',
              }}
            />
            <Bar
              dataKey="count"
              fill={COLORS.primary}
              radius={[4, 4, 0, 0]}
            />
            {median && (
              <ReferenceLine
                x={formatCurrency(median)}
                stroke={COLORS.accent}
                strokeDasharray="5 5"
                label={{ value: 'Median', position: 'top', fill: COLORS.accent }}
              />
            )}
          </BarChart>
        </ResponsiveContainer>
        {targetRange && (
          <p className="text-sm text-muted-foreground mt-2">
            Your target: {formatCurrency(targetRange.min)} - {formatCurrency(targetRange.max)}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
