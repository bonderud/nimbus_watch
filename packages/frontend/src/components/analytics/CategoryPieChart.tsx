// Category Pie Chart Component

import React from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { COLORS } from './chartUtils';

interface CategoryPieChartProps {
  data: { category: string; count: number; percentage: number }[];
  title: string;
  onCategoryClick?: (category: string) => void;
}

export function CategoryPieChart({
  data,
  title,
  onCategoryClick,
}: CategoryPieChartProps) {
  const total = data.reduce((sum, item) => sum + item.count, 0);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={data}
              dataKey="count"
              nameKey="category"
              cx="50%"
              cy="50%"
              outerRadius={100}
              label={({ category, percentage }) =>
                `${category} (${percentage.toFixed(0)}%)`
              }
              onClick={(_, index) => {
                const item = data[index];
                if (item && onCategoryClick) {
                  onCategoryClick(item.category);
                }
              }}
              style={{ cursor: onCategoryClick ? 'pointer' : 'default' }}
            >
              {data.map((_, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS.gradient[index % COLORS.gradient.length]}
                />
              ))}
            </Pie>
            <Tooltip
              formatter={(value: number, name: string) => [
                `${value} (${((value / total) * 100).toFixed(1)}%)`,
                name,
              ]}
              contentStyle={{
                backgroundColor: 'hsl(var(--popover))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '6px',
              }}
            />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
