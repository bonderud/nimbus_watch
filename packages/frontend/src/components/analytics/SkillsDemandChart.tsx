// Skills Demand Bar Chart Component

import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { COLORS } from './chartUtils';

interface SkillsDemandChartProps {
  data: { skill: string; count: number; percentage: number }[];
  userSkills?: string[];
  title?: string;
}

export function SkillsDemandChart({
  data,
  userSkills = [],
  title = 'Skills in Demand',
}: SkillsDemandChartProps) {
  const chartData = data.map(item => ({
    ...item,
    isUserSkill: userSkills.includes(item.skill),
  }));

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={Math.max(300, data.length * 35)}>
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 5, right: 30, left: 100, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis type="number" className="text-muted-foreground" />
            <YAxis
              type="category"
              dataKey="skill"
              tick={{ fontSize: 12 }}
              width={90}
              className="text-muted-foreground"
            />
            <Tooltip
              formatter={(value: number, name: string, props: any) => [
                `${value} jobs (${props.payload.percentage.toFixed(1)}%)`,
                'Demand',
              ]}
              contentStyle={{
                backgroundColor: 'hsl(var(--popover))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '6px',
              }}
            />
            <Bar dataKey="count" radius={[0, 4, 4, 0]}>
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.isUserSkill ? COLORS.secondary : COLORS.primary}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>

        {userSkills.length > 0 && (
          <div className="flex gap-4 justify-center mt-4 text-sm">
            <span className="flex items-center gap-2">
              <span 
                className="w-3 h-3 rounded-sm" 
                style={{ backgroundColor: COLORS.secondary }} 
              />
              Your skills
            </span>
            <span className="flex items-center gap-2">
              <span 
                className="w-3 h-3 rounded-sm" 
                style={{ backgroundColor: COLORS.primary }} 
              />
              Other skills
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
