// Competition Scatter Plot Component

import React from 'react';
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceArea,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { COLORS, formatCurrency } from './chartUtils';

interface CompetitionScatterProps {
  data: {
    title: string;
    salary: number;
    competition: number;
    freshness: number; // 0-1, higher = fresher
    id: string;
  }[];
  onPointClick?: (id: string) => void;
}

export function CompetitionScatter({
  data,
  onPointClick,
}: CompetitionScatterProps) {
  const maxSalary = data.length > 0 ? Math.max(...data.map(d => d.salary)) : 200000;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">Salary vs. Competition</CardTitle>
        <CardDescription>
          🎯 Ideal zone: High salary, low competition, fresh posting
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis
              type="number"
              dataKey="competition"
              name="Est. Applicants"
              unit=" applicants"
              className="text-muted-foreground"
            />
            <YAxis
              type="number"
              dataKey="salary"
              name="Salary"
              tickFormatter={(v) => formatCurrency(v)}
              className="text-muted-foreground"
            />
            <Tooltip
              cursor={{ strokeDasharray: '3 3' }}
              content={({ payload }) => {
                if (!payload?.[0]) return null;
                const d = payload[0].payload;
                return (
                  <div className="bg-popover border border-border rounded-md p-3 shadow-md">
                    <p className="font-semibold text-foreground">{d.title}</p>
                    <p className="text-sm text-muted-foreground">
                      Salary: {formatCurrency(d.salary)}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Est. Applicants: {d.competition}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Freshness: {(d.freshness * 100).toFixed(0)}%
                    </p>
                  </div>
                );
              }}
            />
            <Scatter
              data={data}
              onClick={(point) => onPointClick?.(point.id)}
              style={{ cursor: 'pointer' }}
            >
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={`rgba(59, 130, 246, ${0.3 + entry.freshness * 0.7})`}
                />
              ))}
            </Scatter>
            {/* Ideal zone rectangle */}
            <ReferenceArea
              x1={0}
              x2={50}
              y1={maxSalary * 0.8}
              y2={maxSalary}
              fill={COLORS.secondary}
              fillOpacity={0.1}
              stroke={COLORS.secondary}
              strokeDasharray="5 5"
            />
          </ScatterChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
