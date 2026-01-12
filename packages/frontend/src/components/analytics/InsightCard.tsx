// Insight Card Component

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { InsightType, InsightImportance } from '@nimbus-watch/shared';

interface InsightCardProps {
  type: InsightType;
  title: string;
  message: string;
  importance: InsightImportance;
  data?: any;
}

const typeConfig: Record<InsightType, { icon: string; color: string }> = {
  opportunity: { icon: '💡', color: 'text-green-600' },
  trend: { icon: '📈', color: 'text-blue-600' },
  tip: { icon: '💬', color: 'text-purple-600' },
  warning: { icon: '⚠️', color: 'text-yellow-600' },
  pattern: { icon: '🔍', color: 'text-gray-600' },
};

const importanceBadgeVariant: Record<InsightImportance, 'default' | 'secondary' | 'outline'> = {
  high: 'default',
  medium: 'secondary',
  low: 'outline',
};

export function InsightCard({
  type,
  title,
  message,
  importance,
}: InsightCardProps) {
  const config = typeConfig[type];

  return (
    <Card className={cn(
      'border-l-4',
      importance === 'high' && 'border-l-green-500',
      importance === 'medium' && 'border-l-blue-500',
      importance === 'low' && 'border-l-gray-400'
    )}>
      <CardContent className="pt-4">
        <div className="flex items-start gap-3">
          <span className="text-2xl">{config.icon}</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h4 className={cn('font-semibold', config.color)}>{title}</h4>
              <Badge variant={importanceBadgeVariant[importance]} className="text-xs">
                {importance}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">{message}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface InsightsListProps {
  insights: {
    type: InsightType;
    title: string;
    message: string;
    importance: InsightImportance;
    data?: any;
  }[];
}

export function InsightsList({ insights }: InsightsListProps) {
  // Sort by importance: high > medium > low
  const sortedInsights = [...insights].sort((a, b) => {
    const order = { high: 0, medium: 1, low: 2 };
    return order[a.importance] - order[b.importance];
  });

  return (
    <div className="space-y-3">
      {sortedInsights.map((insight, index) => (
        <InsightCard key={index} {...insight} />
      ))}
    </div>
  );
}
