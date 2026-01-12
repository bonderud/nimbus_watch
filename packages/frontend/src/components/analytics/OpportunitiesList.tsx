// Opportunities List Component

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';

interface OpportunityItem {
  id: string;
  title: string;
  subtitle?: string;
  badges?: { label: string; variant?: 'default' | 'secondary' | 'outline' | 'destructive' }[];
  highlight?: string;
}

interface OpportunitiesListProps {
  title: string;
  icon: string;
  items: OpportunityItem[];
  onItemClick?: (id: string) => void;
  emptyMessage?: string;
  maxItems?: number;
}

export function OpportunitiesList({
  title,
  icon,
  items,
  onItemClick,
  emptyMessage = 'No opportunities found',
  maxItems = 10,
}: OpportunitiesListProps) {
  const displayItems = items.slice(0, maxItems);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <span>{icon}</span>
          <span>{title}</span>
          {items.length > 0 && (
            <Badge variant="secondary" className="ml-auto">
              {items.length}
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {displayItems.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            {emptyMessage}
          </p>
        ) : (
          <ScrollArea className="h-[300px]">
            <div className="space-y-2">
              {displayItems.map((item) => (
                <div
                  key={item.id}
                  className={`p-3 rounded-lg border bg-card hover:bg-muted/50 transition-colors ${
                    onItemClick ? 'cursor-pointer' : ''
                  }`}
                  onClick={() => onItemClick?.(item.id)}
                >
                  <div className="font-medium text-sm line-clamp-1">
                    {item.title}
                  </div>
                  {item.subtitle && (
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {item.subtitle}
                    </div>
                  )}
                  {item.badges && item.badges.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {item.badges.map((badge, idx) => (
                        <Badge 
                          key={idx} 
                          variant={badge.variant || 'secondary'}
                          className="text-xs"
                        >
                          {badge.label}
                        </Badge>
                      ))}
                    </div>
                  )}
                  {item.highlight && (
                    <div className="text-xs text-green-600 font-medium mt-1">
                      {item.highlight}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
        {items.length > maxItems && (
          <Button variant="ghost" size="sm" className="w-full mt-2">
            View all {items.length} items
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
