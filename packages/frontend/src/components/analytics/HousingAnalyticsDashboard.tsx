// Housing Analytics Dashboard Component

import React from 'react';
import type { HousingAnalytics } from '@nimbus-watch/shared';
import { SalaryDistributionChart } from './SalaryDistributionChart';
import { CategoryPieChart } from './CategoryPieChart';
import { TrendLineChart } from './TrendLineChart';
import { MarketGauge } from './MarketGauge';
import { InsightsList } from './InsightCard';
import { OverviewStats } from './OverviewStats';
import { OpportunitiesList } from './OpportunitiesList';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatNumber, formatCurrency } from './chartUtils';

interface HousingAnalyticsDashboardProps {
  analytics: HousingAnalytics;
  onListingClick?: (id: string) => void;
  onFilterChange?: (filterKey: string, value: any) => void;
}

export function HousingAnalyticsDashboard({
  analytics,
  onListingClick,
  onFilterChange,
}: HousingAnalyticsDashboardProps) {
  const { overview, distributions, market, comparisons, insights, opportunities } = analytics;

  // Get market context message
  const getMarketContext = () => {
    switch (market.competitiveness) {
      case 'hot':
        return 'Listings are moving fast! Average days on market is very low. Be prepared to make quick decisions.';
      case 'warm':
        return 'The market is active with moderate competition. Good properties may still move quickly.';
      case 'cool':
        return 'More options available with less pressure. Take time to find the right fit.';
      case 'cold':
        return 'Buyer\'s market with plenty of inventory. You have strong negotiating power.';
      default:
        return 'Market conditions are balanced.';
    }
  };

  return (
    <div className="space-y-6 p-4">
      {/* Overview Stats */}
      <OverviewStats
        title="Housing Market Overview"
        stats={[
          { label: 'Total Listings', value: formatNumber(overview.totalListings), icon: '🏠' },
          { label: 'Median Price', value: formatCurrency(overview.medianPrice), icon: '💰' },
          { label: 'Avg $/SqFt', value: `$${overview.avgPricePerSqft.toFixed(0)}`, icon: '📐' },
          { label: 'New (24h)', value: overview.newListings24h, icon: '🆕' },
          { label: 'Avg Days on Market', value: Math.round(overview.avgDaysOnMarket), icon: '📅' },
        ]}
        columns={4}
      />

      {/* Market Temperature + Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <MarketGauge
          temperature={market.competitiveness}
          metric="Avg Days on Market"
          value={Math.round(overview.avgDaysOnMarket)}
          context={getMarketContext()}
        />

        <div className="lg:col-span-2">
          {insights.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-3">Key Insights</h3>
              <InsightsList insights={insights} />
            </div>
          )}
        </div>
      </div>

      {/* Price Distribution */}
      <SalaryDistributionChart
        data={distributions.price.histogram}
        median={distributions.price.median}
        title="Price Distribution"
      />

      {/* Property Characteristics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CategoryPieChart
          data={distributions.bedrooms.categories}
          title="Bedrooms"
          onCategoryClick={(cat) => onFilterChange?.('bedrooms', cat)}
        />

        <CategoryPieChart
          data={distributions.propertyType.categories}
          title="Property Types"
          onCategoryClick={(cat) => onFilterChange?.('propertyType', cat)}
        />
      </div>

      {/* Neighborhood Comparison */}
      {comparisons.vsNeighborhood.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Neighborhood Comparison</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 px-3">Neighborhood</th>
                    <th className="text-right py-2 px-3">Avg Price</th>
                    <th className="text-right py-2 px-3">$/SqFt</th>
                    <th className="text-right py-2 px-3">Days on Market</th>
                    <th className="text-right py-2 px-3">Listings</th>
                    <th className="text-center py-2 px-3">Trend</th>
                  </tr>
                </thead>
                <tbody>
                  {comparisons.vsNeighborhood.slice(0, 8).map((n, idx) => (
                    <tr 
                      key={idx} 
                      className="border-b hover:bg-muted/50 cursor-pointer"
                      onClick={() => onFilterChange?.('neighborhood', n.neighborhood)}
                    >
                      <td className="py-2 px-3 font-medium">{n.neighborhood}</td>
                      <td className="py-2 px-3 text-right">{formatCurrency(n.avgPrice)}</td>
                      <td className="py-2 px-3 text-right">${n.avgPricePerSqft.toFixed(0)}</td>
                      <td className="py-2 px-3 text-right">{Math.round(n.avgDaysOnMarket)}</td>
                      <td className="py-2 px-3 text-right">{n.listingCount}</td>
                      <td className="py-2 px-3 text-center">
                        <Badge variant={
                          n.trend === 'rising' ? 'destructive' : 
                          n.trend === 'falling' ? 'default' : 
                          'secondary'
                        }>
                          {n.trend === 'rising' ? '📈' : n.trend === 'falling' ? '📉' : '➡️'}
                          {n.trend}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Market Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {market.priceHistory.points.length > 0 && (
          <TrendLineChart
            data={market.priceHistory.points}
            title="Price History"
            valueLabel="Avg Price"
            color="#3b82f6"
          />
        )}

        {market.inventoryTrend.points.length > 0 && (
          <TrendLineChart
            data={market.inventoryTrend.points}
            title="Inventory Trend"
            valueLabel="Listings"
            color="#10b981"
          />
        )}
      </div>

      {/* Rent vs Buy Analysis */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">Rent vs. Buy Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <div className="text-sm text-muted-foreground mb-1">Est. Monthly Mortgage</div>
              <div className="text-2xl font-bold">{formatCurrency(comparisons.rentVsBuy.monthlyMortgage)}</div>
            </div>
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <div className="text-sm text-muted-foreground mb-1">Est. Monthly Rent</div>
              <div className="text-2xl font-bold">{formatCurrency(comparisons.rentVsBuy.avgRent)}</div>
            </div>
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <div className="text-sm text-muted-foreground mb-1">Break-Even</div>
              <div className="text-2xl font-bold">{comparisons.rentVsBuy.breakEvenYears} years</div>
            </div>
          </div>
          <div className="mt-4 text-center">
            <Badge 
              variant={
                comparisons.rentVsBuy.recommendation === 'buy' ? 'default' : 
                comparisons.rentVsBuy.recommendation === 'rent' ? 'secondary' : 
                'outline'
              }
              className="text-lg px-4 py-2"
            >
              Recommendation: {comparisons.rentVsBuy.recommendation.toUpperCase()}
            </Badge>
          </div>
          <div className="mt-3 text-xs text-muted-foreground text-center">
            {comparisons.rentVsBuy.factors.join(' • ')}
          </div>
        </CardContent>
      </Card>

      {/* Value Score */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">Value Score Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { label: 'Overall', value: comparisons.valueScore.overall },
              { label: 'Price', value: comparisons.valueScore.priceScore },
              { label: 'Location', value: comparisons.valueScore.locationScore },
              { label: 'Condition', value: comparisons.valueScore.conditionScore },
              { label: 'Potential', value: comparisons.valueScore.potentialScore },
            ].map((score) => (
              <div key={score.label} className="text-center">
                <div className="text-3xl font-bold">{score.value}</div>
                <div className="text-sm text-muted-foreground">{score.label}</div>
                <div className="w-full h-2 bg-muted rounded-full mt-2">
                  <div 
                    className="h-full bg-primary rounded-full"
                    style={{ width: `${score.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Opportunities */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <OpportunitiesList
          title="Below Market"
          icon="💎"
          items={opportunities.belowMarket.map((listing: any) => ({
            id: listing.id,
            title: listing.address,
            subtitle: `${listing.bedrooms}BR/${listing.bathrooms}BA`,
            highlight: formatCurrency(listing.price),
            badges: [{ label: 'Value' }],
          }))}
          onItemClick={onListingClick}
          emptyMessage="No below market listings"
        />

        <OpportunitiesList
          title="New Listings"
          icon="🆕"
          items={opportunities.newListings.map((listing: any) => ({
            id: listing.id,
            title: listing.address,
            subtitle: listing.propertyType,
            highlight: formatCurrency(listing.price),
            badges: [{ label: 'New' }],
          }))}
          onItemClick={onListingClick}
          emptyMessage="No new listings today"
        />

        <OpportunitiesList
          title="Price Reduced"
          icon="📉"
          items={opportunities.priceReduced.map((listing: any) => ({
            id: listing.id,
            title: listing.address,
            subtitle: formatCurrency(listing.price),
            highlight: `${Math.abs(listing.priceChange).toFixed(0)}% off`,
            badges: [{ label: 'Reduced', variant: 'destructive' as const }],
          }))}
          onItemClick={onListingClick}
          emptyMessage="No price reductions"
        />

        <OpportunitiesList
          title="Motivated Sellers"
          icon="⏰"
          items={opportunities.motivated.map((listing: any) => ({
            id: listing.id,
            title: listing.address,
            subtitle: formatCurrency(listing.price),
            highlight: `${listing.daysOnMarket} days on market`,
          }))}
          onItemClick={onListingClick}
          emptyMessage="No motivated sellers found"
        />
      </div>
    </div>
  );
}
