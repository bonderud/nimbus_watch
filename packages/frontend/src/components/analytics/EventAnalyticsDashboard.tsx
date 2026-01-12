// Event Analytics Dashboard Component

import React from 'react';
import type { EventAnalytics } from '@nimbus-watch/shared';
import { CategoryPieChart } from './CategoryPieChart';
import { CalendarHeatmap } from './CalendarHeatmap';
import { TrendLineChart } from './TrendLineChart';
import { InsightsList } from './InsightCard';
import { OverviewStats } from './OverviewStats';
import { OpportunitiesList } from './OpportunitiesList';
import { formatNumber, formatCurrency } from './chartUtils';

interface EventAnalyticsDashboardProps {
  analytics: EventAnalytics;
  onEventClick?: (id: string) => void;
  onDateClick?: (date: string) => void;
  onFilterChange?: (filterKey: string, value: any) => void;
}

export function EventAnalyticsDashboard({
  analytics,
  onEventClick,
  onDateClick,
  onFilterChange,
}: EventAnalyticsDashboardProps) {
  const { overview, distributions, calendar, insights, opportunities } = analytics;

  // Transform calendar data for heatmap (count events per date)
  const calendarData: Record<string, number> = {};
  Object.entries(calendar.byDate).forEach(([date, events]) => {
    calendarData[date] = (events as any[]).length;
  });

  return (
    <div className="space-y-6 p-4">
      {/* Overview Stats */}
      <OverviewStats
        title="Events Overview"
        stats={[
          { label: 'Total Events', value: formatNumber(overview.totalEvents), icon: '🎉' },
          { label: 'Free Events', value: overview.freeEvents, icon: '🆓' },
          { label: 'This Weekend', value: overview.thisWeekend, icon: '📅' },
          { label: 'Avg Price', value: overview.avgPrice > 0 ? formatCurrency(overview.avgPrice) : 'Free', icon: '💵' },
          { label: 'Nearby (<5mi)', value: overview.nearbyCount, icon: '📍' },
        ]}
        columns={4}
      />

      {/* Insights */}
      {insights.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-3">Key Insights</h3>
          <InsightsList insights={insights} />
        </div>
      )}

      {/* Calendar and Categories */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CalendarHeatmap
          data={calendarData}
          title="Event Calendar"
          onDateClick={onDateClick}
        />

        <CategoryPieChart
          data={distributions.category.categories}
          title="Event Categories"
          onCategoryClick={(cat) => onFilterChange?.('category', cat)}
        />
      </div>

      {/* Time Distributions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CategoryPieChart
          data={distributions.dayOfWeek.categories}
          title="Events by Day of Week"
          onCategoryClick={(cat) => onFilterChange?.('dayOfWeek', cat)}
        />

        <CategoryPieChart
          data={distributions.timeOfDay.categories}
          title="Events by Time of Day"
          onCategoryClick={(cat) => onFilterChange?.('timeOfDay', cat)}
        />
      </div>

      {/* Venues */}
      {distributions.venue.categories.length > 0 && (
        <CategoryPieChart
          data={distributions.venue.categories.slice(0, 10)}
          title="Top Venues"
          onCategoryClick={(venue) => onFilterChange?.('venue', venue)}
        />
      )}

      {/* Opportunities */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <OpportunitiesList
          title="Hidden Gems"
          icon="💎"
          items={opportunities.hiddenGems.map((event: any) => ({
            id: event.id,
            title: event.title,
            subtitle: event.venueName,
            highlight: `Rating: ${event.rating?.toFixed(1)}`,
            badges: event.category ? [{ label: event.category }] : undefined,
          }))}
          onItemClick={onEventClick}
          emptyMessage="No hidden gems found"
        />

        <OpportunitiesList
          title="Best Value"
          icon="⭐"
          items={opportunities.bestValue.map((event: any) => ({
            id: event.id,
            title: event.title,
            subtitle: event.price ? formatCurrency(event.price) : 'Free',
            highlight: `Rating: ${event.rating?.toFixed(1)}`,
          }))}
          onItemClick={onEventClick}
          emptyMessage="No best value events found"
        />

        <OpportunitiesList
          title="Last Minute"
          icon="⏰"
          items={opportunities.lastMinute.map((event: any) => ({
            id: event.id,
            title: event.title,
            subtitle: new Date(event.startDate).toLocaleDateString(),
            badges: [{ label: 'Happening Soon', variant: 'destructive' as const }],
          }))}
          onItemClick={onEventClick}
          emptyMessage="No last minute events"
        />

        <OpportunitiesList
          title="Unique Experiences"
          icon="✨"
          items={opportunities.uniqueExperiences.map((event: any) => ({
            id: event.id,
            title: event.title,
            subtitle: event.venueName,
            badges: event.category ? [{ label: event.category }] : undefined,
          }))}
          onItemClick={onEventClick}
          emptyMessage="No unique experiences found"
        />
      </div>

      {/* Date Recommendations */}
      {calendar.recommendations.length > 0 && (
        <div className="bg-muted/50 rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-3">📅 Recommended Dates</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {calendar.recommendations.map((rec, index) => (
              <div
                key={index}
                className="p-3 bg-card rounded-lg border cursor-pointer hover:border-primary transition-colors"
                onClick={() => onDateClick?.(rec.date)}
              >
                <div className="font-medium">{new Date(rec.date).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</div>
                <div className="text-sm text-muted-foreground">{rec.eventCount} events</div>
                <div className="text-xs text-muted-foreground mt-1">{rec.reason}</div>
                {rec.highlights.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {rec.highlights.map((h, i) => (
                      <span key={i} className="text-xs bg-muted px-2 py-0.5 rounded">{h}</span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
