// Review Analytics Dashboard Component

import React from 'react';
import type { ReviewAnalytics } from '@nimbus-watch/shared';
import { CategoryPieChart } from './CategoryPieChart';
import { AspectRadarChart } from './AspectRadarChart';
import { InsightsList } from './InsightCard';
import { OverviewStats } from './OverviewStats';
import { OpportunitiesList } from './OpportunitiesList';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatNumber } from './chartUtils';

interface ReviewAnalyticsDashboardProps {
  analytics: ReviewAnalytics;
  onPlaceClick?: (id: string) => void;
  onFilterChange?: (filterKey: string, value: any) => void;
}

export function ReviewAnalyticsDashboard({
  analytics,
  onPlaceClick,
  onFilterChange,
}: ReviewAnalyticsDashboardProps) {
  const { overview, distributions, aspects, trends, insights, comparisons } = analytics;

  // Transform aspects for radar chart
  const aspectData = Object.entries(aspects).map(([aspect, data]) => ({
    aspect: aspect.charAt(0).toUpperCase() + aspect.slice(1),
    score: data.averageScore,
    benchmark: 3.5, // Area average benchmark
  }));

  // Transform rating distribution for display
  const ratingData = distributions.rating.distribution.map(d => ({
    category: `${d.rating} ⭐`,
    count: d.count,
    percentage: (d.count / overview.totalPlaces) * 100,
  }));

  return (
    <div className="space-y-6 p-4">
      {/* Overview Stats */}
      <OverviewStats
        title="Places Overview"
        stats={[
          { label: 'Total Places', value: formatNumber(overview.totalPlaces), icon: '📍' },
          { label: 'Avg Rating', value: overview.avgRating.toFixed(1), icon: '⭐' },
          { label: 'Top Rated (4.5+)', value: overview.topRatedCount, icon: '🏆' },
          { label: 'Open Now', value: overview.openNowCount, icon: '🟢' },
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

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Rating Distribution */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Rating Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[5, 4, 3, 2, 1].map(rating => {
                const item = distributions.rating.distribution.find(d => d.rating === rating);
                const count = item?.count || 0;
                const percentage = overview.totalPlaces > 0 
                  ? (count / overview.totalPlaces) * 100 
                  : 0;
                return (
                  <div key={rating} className="flex items-center gap-3">
                    <span className="w-12 text-sm font-medium">{rating} ⭐</span>
                    <div className="flex-1 h-4 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-yellow-500 rounded-full transition-all"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="w-12 text-sm text-muted-foreground text-right">
                      {count}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 text-center">
              <span className="text-2xl font-bold">{distributions.rating.average.toFixed(1)}</span>
              <span className="text-muted-foreground ml-2">average rating</span>
            </div>
          </CardContent>
        </Card>

        {/* Aspect Analysis */}
        {aspectData.length > 0 && (
          <AspectRadarChart
            data={aspectData}
            title="Aspect Ratings"
          />
        )}
      </div>

      {/* Category & Price Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CategoryPieChart
          data={distributions.category.categories}
          title="Place Categories"
          onCategoryClick={(cat) => onFilterChange?.('category', cat)}
        />

        <CategoryPieChart
          data={distributions.priceLevel.categories}
          title="Price Level Distribution"
          onCategoryClick={(level) => onFilterChange?.('priceLevel', level)}
        />
      </div>

      {/* Price vs Quality Comparison */}
      {comparisons.vsPrice.byPriceLevel.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Price vs Quality Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {comparisons.vsPrice.byPriceLevel.map((item) => (
                <div 
                  key={item.level}
                  className={`p-4 rounded-lg border text-center ${
                    item.level === comparisons.vsPrice.bestValueLevel 
                      ? 'border-green-500 bg-green-50 dark:bg-green-950/20' 
                      : ''
                  }`}
                >
                  <div className="text-2xl font-bold">{item.level}</div>
                  <div className="text-lg text-muted-foreground">
                    {item.avgRating.toFixed(1)} ⭐
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {item.count} places
                  </div>
                  {item.level === comparisons.vsPrice.bestValueLevel && (
                    <Badge className="mt-2" variant="default">Best Value</Badge>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Trends */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <OpportunitiesList
          title="Recently Improved"
          icon="📈"
          items={trends.recentlyImproved.map((place: any) => ({
            id: place.id,
            title: place.name,
            subtitle: place.category,
            highlight: `${place.rating?.toFixed(1)} ⭐`,
            badges: [{ label: 'Improving' }],
          }))}
          onItemClick={onPlaceClick}
          emptyMessage="No improving places found"
        />

        <OpportunitiesList
          title="Recently Declined"
          icon="📉"
          items={trends.recentlyDeclined.map((place: any) => ({
            id: place.id,
            title: place.name,
            subtitle: place.category,
            highlight: `${place.rating?.toFixed(1)} ⭐`,
            badges: [{ label: 'Declining', variant: 'destructive' as const }],
          }))}
          onItemClick={onPlaceClick}
          emptyMessage="No declining places found"
        />

        <OpportunitiesList
          title="Newly Opened"
          icon="🆕"
          items={trends.newlyOpened.map((place: any) => ({
            id: place.id,
            title: place.name,
            subtitle: place.category,
            badges: [{ label: 'New' }],
          }))}
          onItemClick={onPlaceClick}
          emptyMessage="No new places found"
        />

        <OpportunitiesList
          title="Consistent Quality"
          icon="✨"
          items={trends.consistentQuality.map((place: any) => ({
            id: place.id,
            title: place.name,
            subtitle: place.category,
            highlight: `${place.rating?.toFixed(1)} ⭐`,
            badges: [{ label: 'Reliable' }],
          }))}
          onItemClick={onPlaceClick}
          emptyMessage="No consistent places found"
        />
      </div>

      {/* Area Comparison */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">Area Comparison</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-6">
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <div className="text-sm text-muted-foreground mb-1">Your Results</div>
              <div className="text-2xl font-bold">{comparisons.vsArea.yourResults.avgRating.toFixed(1)} ⭐</div>
              <div className="text-sm text-muted-foreground">{comparisons.vsArea.yourResults.count} places</div>
            </div>
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <div className="text-sm text-muted-foreground mb-1">Area Average</div>
              <div className="text-2xl font-bold">{comparisons.vsArea.areaAverage.avgRating.toFixed(1)} ⭐</div>
              <div className="text-sm text-muted-foreground">{comparisons.vsArea.areaAverage.count} places</div>
            </div>
          </div>
          <p className="text-sm text-muted-foreground text-center mt-4">
            {comparisons.vsArea.insight}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
