// Overview Stats Card Component

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface StatItem {
  label: string;
  value: string | number;
  change?: number; // percentage change
  icon?: string;
}

interface OverviewStatsProps {
  title: string;
  stats: StatItem[];
  columns?: 2 | 3 | 4;
}

export function OverviewStats({ 
  title, 
  stats, 
  columns = 3 
}: OverviewStatsProps) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className={cn(
          'grid gap-4',
          columns === 2 && 'grid-cols-2',
          columns === 3 && 'grid-cols-3',
          columns === 4 && 'grid-cols-2 md:grid-cols-4'
        )}>
          {stats.map((stat, index) => (
            <div 
              key={index} 
              className="text-center p-3 rounded-lg bg-muted/50"
            >
              {stat.icon && (
                <span className="text-2xl mb-1 block">{stat.icon}</span>
              )}
              <div className="text-2xl font-bold text-foreground">
                {stat.value}
              </div>
              <div className="text-xs text-muted-foreground">
                {stat.label}
              </div>
              {stat.change !== undefined && (
                <div className={cn(
                  'text-xs mt-1 font-medium',
                  stat.change > 0 && 'text-green-600',
                  stat.change < 0 && 'text-red-600',
                  stat.change === 0 && 'text-muted-foreground'
                )}>
                  {stat.change > 0 ? '↑' : stat.change < 0 ? '↓' : ''}
                  {Math.abs(stat.change).toFixed(1)}%
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
