6. **Sentiment Word Cloud**
   - Common words from reviews
   - Size = frequency, Color = sentiment
   - Click to see reviews containing word

7. **Comparison Table**
   - Side-by-side comparison of selected places
   - All aspects rated
   - Winner highlighting per category

8. **"Trust Score" Gauge**
   - Based on review count, recency, authenticity
   - Helps identify reliable ratings
   - Flags suspicious review patterns

---

### 🏠 Housing Analytics

```typescript
// src/analytics/housingAnalytics. ts

interface HousingAnalytics {
  // Overview
  overview: {
    totalListings: number;
    avgPrice: number;
    medianPrice: number;
    avgPricePerSqft: number;
    newListings24h: number;
    avgDaysOnMarket: number;
  };

  // Distributions
  distributions: {
    price: PriceDistribution;
    bedrooms: CategoryDistribution;
    bathrooms: CategoryDistribution;
    sqft: NumberDistribution;
    propertyType: CategoryDistribution;
    yearBuilt: NumberDistribution;
  };

  // Market Analysis
  market: {
    pricePerSqftByArea: Record<string, number>;
    priceHistory: TimeSeries;           // Market trend
    inventoryTrend: TimeSeries;         // Listings over time
    daysOnMarketTrend: TimeSeries;
    competitiveness: 'hot' | 'warm' | 'cool' | 'cold';
  };

  // Comparisons
  comparisons: {
    vsNeighborhood: NeighborhoodComparison[];
    rentVsBuy: RentVsBuyAnalysis;
    valueScore: ValueScoreBreakdown;
  };

  // Insights
  insights: HousingInsight[];

  // Opportunities
  opportunities: {
    belowMarket: ListingResult[];       // Priced below area average
    newListings: ListingResult[];       // Just posted
    priceReduced: ListingResult[];      // Recent price drops
    motivated: ListingResult[];          // Long time on market
  };
}

interface NeighborhoodComparison {
  neighborhood: string;
  avgPrice: number;
  avgPricePerSqft: number;
  avgDaysOnMarket: number;
  listingCount: number;
  trend: 'rising' | 'stable' | 'falling';
}

interface RentVsBuyAnalysis {
  monthlyMortgage: number;      // Estimated at current rates
  avgRent: number;
  breakEvenYears: number;
  recommendation: 'buy' | 'rent' | 'depends';
  factors: string[];
}

interface ValueScoreBreakdown {
  overall: number;              // 0-100
  priceScore: number;           // vs market
  locationScore: number;        // amenities, schools, etc.
  conditionScore: number;       // age, updates
  potentialScore: number;       // appreciation potential
}
```

**Housing Analytics Visualizations:**

1. **Price Distribution Histogram**
   - Price ranges with counts
   - Your budget range highlighted
   - Median and average markers
   - Percentile indicators

2. **Price per Sq Ft Map**
   - Choropleth map of neighborhoods
   - Color intensity = price/sqft
   - Identify value areas

3. **Market Temperature Gauge**
   - Hot/Warm/Cool/Cold indicator
   - Based on days on market, price changes
   - Historical comparison

4. **Price Trend Line Chart**
   - Market prices over time
   - Listing prices vs sale prices
   - Forecast trend line

5. **Bedroom/Price Scatter Plot**
   - Listings plotted by beds vs price
   - Size = square footage
   - Identify outliers (good deals)

6. **Days on Market Distribution**
   - How long listings stay active
   - Fresh listings highlighted
   - Stale listing warnings

7. **Neighborhood Comparison Bar Chart**
   - Side-by-side neighborhood stats
   - Price, schools, amenities
   - Click to filter by neighborhood

8. **Affordability Calculator Widget**
   - Input income/down payment
   - Show affordable price range
   - Filter results to match

9. **Commute Time Overlay**
   - Isochrone map from work location
   - 15/30/45/60 minute zones
   - Listings within each zone

10. **Investment Potential Score Card**
    - Appreciation history
    - Rental yield estimate
    - Development plans nearby

---

## Analytics Engine Implementation

```typescript
// src/analytics/AnalyticsEngine.ts

import { SearchResult, FilterSchema } from '@/types';
import {
  JobAnalytics,
  EventAnalytics,
  ReviewAnalytics,
  HousingAnalytics,
} from './types';

type AnalyticsResult = JobAnalytics | EventAnalytics | ReviewAnalytics | HousingAnalytics;

export class AnalyticsEngine {
  /**
   * Compute analytics for search results
   */
  async compute(
    useCaseId: string,
    results: SearchResult[],
    filters: Record<string, any>
  ): Promise<AnalyticsResult> {
    switch (useCaseId) {
      case 'jobs':
        return this.computeJobAnalytics(results, filters);
      case 'events': 
        return this.computeEventAnalytics(results, filters);
      case 'reviews': 
        return this.computeReviewAnalytics(results, filters);
      case 'housing': 
        return this.computeHousingAnalytics(results, filters);
      default:
        throw new Error(`Unknown use case: ${useCaseId}`);
    }
  }

  /**
   * Job-specific analytics
   */
  private async computeJobAnalytics(
    results: SearchResult[],
    filters: Record<string, any>
  ): Promise<JobAnalytics> {
    const jobs = results.map(r => r.normalizedData);

    // Extract salary data (only from jobs that have it)
    const salaries = jobs
      .filter(j => j. salary?. min || j.salary?.max)
      .map(j => {
        const min = j.salary?.min || j.salary?.max;
        const max = j.salary?.max || j.salary?.min;
        return (min + max) / 2;
      });

    // Compute salary statistics
    const salaryStats = this.computeNumberStats(salaries);

    // Compute distributions
    const experienceDist = this.computeCategoryDistribution(
      jobs,
      'experienceLevel'
    );
    const companySizeDist = this.computeCategoryDistribution(
      jobs,
      'companySize'
    );
    const remoteDist = this.computeCategoryDistribution(
      jobs,
      'remoteType'
    );

    // Compute freshness
    const now = new Date();
    const freshJobs = jobs.filter(j => {
      const posted = new Date(j.postedAt);
      const hoursSince = (now.getTime() - posted.getTime()) / (1000 * 60 * 60);
      return hoursSince <= 24;
    });

    // Compute skill demand
    const skillCounts:  Record<string, number> = {};
    jobs.forEach(job => {
      (job.skills || []).forEach((skill: string) => {
        skillCounts[skill] = (skillCounts[skill] || 0) + 1;
      });
    });
    const skillDemand = Object.entries(skillCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 20)
      .map(([skill, count]) => ({
        skill,
        count,
        percentage: (count / jobs.length) * 100,
      }));

    // Identify opportunities
    const lowCompetition = jobs
      .filter(j => j. estimatedApplicants && j.estimatedApplicants < 50)
      .sort((a, b) => (a.estimatedApplicants || 0) - (b.estimatedApplicants || 0))
      .slice(0, 10);

    const aboveMarket = salaryStats.median
      ? jobs
          .filter(j => {
            const salary = ((j.salary?.min || 0) + (j.salary?.max || 0)) / 2;
            return salary > salaryStats.median * 1.1;
          })
          .slice(0, 10)
      : [];

    // Generate insights
    const insights = this. generateJobInsights(jobs, salaryStats, skillDemand);

    return {
      overview: {
        totalJobs: jobs.length,
        freshJobs:  freshJobs.length,
        remoteJobs: jobs.filter(j => j.remoteType === 'remote').length,
        avgSalary:  salaryStats.mean,
        medianSalary: salaryStats.median,
        avgCompetition: this.average(
          jobs.map(j => j.estimatedApplicants).filter(Boolean)
        ),
      },
      distributions: {
        salary: {
          ... salaryStats,
          histogram: this.computeHistogram(salaries, 10),
          byExperience: this.groupedStats(jobs, 'experienceLevel', salaries),
          byLocation: this.groupedStats(jobs, 'location. city', salaries),
        },
        experienceLevel: experienceDist,
        companySize: companySizeDist,
        remote: remoteDist,
        location: this.computeGeoDistribution(jobs),
        postingAge: this.computeTimeDistribution(jobs, 'postedAt'),
        industry: this.computeCategoryDistribution(jobs, 'industry'),
      },
      trends: {
        postingVelocity: this. computePostingVelocity(jobs),
        salaryTrend: this.computeSalaryTrend(jobs),
        demandBySkill: skillDemand,
      },
      insights,
      opportunities: {
        lowCompetition,
        aboveMarket,
        freshListings: freshJobs.slice(0, 10),
        directHire: jobs
          .filter(j => j. source === 'company_site')
          .slice(0, 10),
      },
    };
  }

  /**
   * Event-specific analytics
   */
  private async computeEventAnalytics(
    results:  SearchResult[],
    filters:  Record<string, any>
  ): Promise<EventAnalytics> {
    const events = results.map(r => r.normalizedData);

    // Group by date for calendar
    const byDate:  Record<string, any[]> = {};
    events.forEach(event => {
      const date = new Date(event.startDate).toISOString().split('T')[0];
      if (!byDate[date]) byDate[date] = [];
      byDate[date].push(event);
    });

    // Find busy days
    const busyDays = Object.entries(byDate)
      .filter(([, events]) => events.length >= 5)
      .map(([date]) => date);

    // Compute distributions
    const categoryDist = this.computeCategoryDistribution(events, 'category');
    const priceDist = this.computePriceDistribution(events);

    // Day of week distribution
    const dayOfWeekCounts: Record<string, number> = {
      'Sunday': 0, 'Monday': 0, 'Tuesday': 0, 'Wednesday': 0,
      'Thursday': 0, 'Friday': 0, 'Saturday': 0
    };
    events.forEach(event => {
      const day = new Date(event.startDate).toLocaleDateString('en-US', { weekday: 'long' });
      dayOfWeekCounts[day]++;
    });

    // Time of day distribution
    const timeOfDayCounts: Record<string, number> = {
      'Morning': 0, 'Afternoon': 0, 'Evening':  0, 'Night': 0
    };
    events. forEach(event => {
      const hour = new Date(event.startDate).getHours();
      if (hour >= 6 && hour < 12) timeOfDayCounts['Morning']++;
      else if (hour >= 12 && hour < 17) timeOfDayCounts['Afternoon']++;
      else if (hour >= 17 && hour < 21) timeOfDayCounts['Evening']++;
      else timeOfDayCounts['Night']++;
    });

    // Identify hidden gems (high quality, low promotion)
    const hiddenGems = events
      .filter(e => e. rating >= 4.0 && e.attendeeCount < 100)
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 10);

    // Free events
    const freeEvents = events. filter(e => ! e.price || e.price === 0);

    // This weekend
    const now = new Date();
    const nextSunday = new Date(now);
    nextSunday.setDate(now.getDate() + (7 - now.getDay()));
    const thisWeekend = events.filter(e => {
      const eventDate = new Date(e.startDate);
      return eventDate >= now && eventDate <= nextSunday &&
             (eventDate.getDay() === 0 || eventDate.getDay() === 6);
    });

    // Generate insights
    const insights = this. generateEventInsights(events, categoryDist, busyDays);

    return {
      overview: {
        totalEvents: events.length,
        freeEvents: freeEvents.length,
        thisWeekend: thisWeekend.length,
        avgPrice: this.average(events.map(e => e.price).filter(Boolean)),
        nearbyCount: events.filter(e => e.distance && e.distance <= 5).length,
      },
      distributions: {
        category: categoryDist,
        price: priceDist,
        dayOfWeek: this.objectToDistribution(dayOfWeekCounts),
        timeOfDay: this. objectToDistribution(timeOfDayCounts),
        venue: this.computeCategoryDistribution(events, 'venueName'),
        distance: this.computeDistanceDistribution(events),
      },
      calendar: {
        byDate,
        busyDays,
        recommendations: this.generateDateRecommendations(byDate),
      },
      insights,
      opportunities: {
        hiddenGems,
        bestValue: events
          .filter(e => e. price && e.rating)
          .sort((a, b) => (b.rating / (b.price || 1)) - (a.rating / (a. price || 1)))
          .slice(0, 10),
        lastMinute: events
          .filter(e => {
            const hoursUntil = (new Date(e.startDate).getTime() - now.getTime()) / (1000 * 60 * 60);
            return hoursUntil > 0 && hoursUntil < 48;
          })
          .slice(0, 10),
        uniqueExperiences: events
          .filter(e => e.isUnique || e.category === 'special')
          .slice(0, 10),
      },
    };
  }

  /**
   * Review-specific analytics
   */
  private async computeReviewAnalytics(
    results: SearchResult[],
    filters: Record<string, any>
  ): Promise<ReviewAnalytics> {
    const places = results.map(r => r.normalizedData);

    // Rating distribution
    const ratingCounts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    places.forEach(place => {
      const roundedRating = Math.round(place.rating);
      if (roundedRating >= 1 && roundedRating <= 5) {
        ratingCounts[roundedRating]++;
      }
    });

    // Aspect analysis (if available)
    const aspects = this.computeAspectAnalysis(places);

    // Identify trends
    const recentlyImproved = places
      .filter(p => p.ratingTrend === 'improving')
      .slice(0, 10);
    const recentlyDeclined = places
      .filter(p => p.ratingTrend === 'declining')
      .slice(0, 10);

    // Area comparison
    const areaAvg = {
      avgRating: this.average(places.map(p => p.rating)),
      avgPrice: this.average(places. map(p => p.priceLevel).filter(Boolean)),
      count: places.length,
    };

    // Generate insights
    const insights = this. generateReviewInsights(places, aspects);

    return {
      overview:  {
        totalPlaces: places.length,
        avgRating: areaAvg. avgRating,
        avgPrice: areaAvg.avgPrice,
        topRatedCount: places. filter(p => p.rating >= 4.5).length,
        openNowCount: places.filter(p => p.isOpenNow).length,
      },
      distributions: {
        rating: {
          distribution: Object.entries(ratingCounts).map(([rating, count]) => ({
            rating:  parseInt(rating),
            count,
          })),
          average: areaAvg.avgRating,
        },
        priceLevel: this.computeCategoryDistribution(places, 'priceLevel'),
        category: this.computeCategoryDistribution(places, 'category'),
        distance: this.computeDistanceDistribution(places),
      },
      aspects,
      trends: {
        recentlyImproved,
        recentlyDeclined,
        newlyOpened: places. filter(p => p.isNew).slice(0, 10),
        consistentQuality: places
          .filter(p => p.ratingVariance && p.ratingVariance < 0.5 && p.rating >= 4.0)
          .slice(0, 10),
      },
      insights,
      comparisons: {
        vsArea: {
          yourResults: areaAvg,
          areaAverage: areaAvg, // Would come from cached market data
          insight: 'Your search results match the area average.',
        },
        vsPrice:  this.computePriceComparison(places),
      },
    };
  }

  /**
   * Housing-specific analytics
   */
  private async computeHousingAnalytics(
    results: SearchResult[],
    filters: Record<string, any>
  ): Promise<HousingAnalytics> {
    const listings = results.map(r => r.normalizedData);

    // Price statistics
    const prices = listings.map(l => l.price).filter(Boolean);
    const priceStats = this.computeNumberStats(prices);

    // Price per sqft
    const pricesPerSqft = listings
      .filter(l => l. price && l.sqft)
      .map(l => l.price / l.sqft);
    const pricePerSqftStats = this.computeNumberStats(pricesPerSqft);

    // Days on market
    const daysOnMarket = listings.map(l => l.daysOnMarket).filter(Boolean);
    const domStats = this.computeNumberStats(daysOnMarket);

    // Distributions
    const bedroomDist = this.computeCategoryDistribution(listings, 'bedrooms');
    const propertyTypeDist = this.computeCategoryDistribution(listings, 'propertyType');

    // New listings (last 24h)
    const now = new Date();
    const newListings = listings.filter(l => {
      const listed = new Date(l.listedDate);
      const hoursSince = (now.getTime() - listed.getTime()) / (1000 * 60 * 60);
      return hoursSince <= 24;
    });

    // Price reduced
    const priceReduced = listings
      .filter(l => l.priceChange && l.priceChange < 0)
      .sort((a, b) => a.priceChange - b.priceChange)
      .slice(0, 10);

    // Below market
    const belowMarket = listings
      .filter(l => {
        if (!l.price || ! priceStats.median) return false;
        return l.price < priceStats.median * 0.9;
      })
      .slice(0, 10);

    // Neighborhood comparison
    const neighborhoods = this.computeNeighborhoodComparison(listings);

    // Market competitiveness
    const avgDOM = domStats.mean || 30;
    const competitiveness = 
      avgDOM < 14 ? 'hot' :
      avgDOM < 30 ? 'warm' : 
      avgDOM < 60 ? 'cool' : 'cold';

    // Generate insights
    const insights = this.generateHousingInsights(
      listings, priceStats, pricePerSqftStats, competitiveness
    );

    return {
      overview: {
        totalListings: listings.length,
        avgPrice: priceStats.mean,
        medianPrice: priceStats.median,
        avgPricePerSqft: pricePerSqftStats.mean,
        newListings24h: newListings.length,
        avgDaysOnMarket: domStats.mean,
      },
      distributions: {
        price: {
          ... priceStats,
          histogram:  this.computeHistogram(prices, 10),
        },
        bedrooms: bedroomDist,
        bathrooms: this.computeCategoryDistribution(listings, 'bathrooms'),
        sqft: this.computeNumberDistribution(listings, 'sqft'),
        propertyType: propertyTypeDist,
        yearBuilt: this.computeNumberDistribution(listings, 'yearBuilt'),
      },
      market: {
        pricePerSqftByArea: this.computePricePerSqftByArea(listings),
        priceHistory: this.computePriceHistory(listings),
        inventoryTrend: this.computeInventoryTrend(listings),
        daysOnMarketTrend: this.computeDOMTrend(listings),
        competitiveness,
      },
      comparisons: {
        vsNeighborhood: neighborhoods,
        rentVsBuy: this.computeRentVsBuy(priceStats. median, filters),
        valueScore: this.computeValueScores(listings),
      },
      insights,
      opportunities: {
        belowMarket,
        newListings:  newListings.slice(0, 10),
        priceReduced,
        motivated: listings
          .filter(l => l. daysOnMarket && l.daysOnMarket > 60)
          .sort((a, b) => b.daysOnMarket - a. daysOnMarket)
          .slice(0, 10),
      },
    };
  }

  // ============================================
  // HELPER METHODS
  // ============================================

  private computeNumberStats(numbers: number[]): {
    min: number;
    max: number;
    mean: number;
    median: number;
    stdDev: number;
    percentiles: Record<string, number>;
  } {
    if (numbers.length === 0) {
      return {
        min:  0, max: 0, mean: 0, median: 0, stdDev: 0,
        percentiles: { p10: 0, p25: 0, p50: 0, p75: 0, p90: 0 }
      };
    }

    const sorted = [... numbers].sort((a, b) => a - b);
    const sum = sorted.reduce((a, b) => a + b, 0);
    const mean = sum / sorted.length;
    
    const squaredDiffs = sorted.map(n => Math.pow(n - mean, 2));
    const variance = squaredDiffs.reduce((a, b) => a + b, 0) / sorted.length;
    const stdDev = Math.sqrt(variance);

    const percentile = (p: number) => {
      const index = Math.ceil((p / 100) * sorted.length) - 1;
      return sorted[Math.max(0, index)];
    };

    return {
      min: sorted[0],
      max: sorted[sorted.length - 1],
      mean,
      median: percentile(50),
      stdDev,
      percentiles: {
        p10: percentile(10),
        p25: percentile(25),
        p50: percentile(50),
        p75: percentile(75),
        p90: percentile(90),
      },
    };
  }

  private computeCategoryDistribution(
    items: any[],
    field: string
  ): CategoryDistribution {
    const counts:  Record<string, number> = {};
    
    items.forEach(item => {
      const value = this.getNestedValue(item, field);
      if (value !== undefined && value !== null) {
        const key = String(value);
        counts[key] = (counts[key] || 0) + 1;
      }
    });

    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    
    return {
      categories: Object.entries(counts)
        .map(([category, count]) => ({
          category,
          count,
          percentage: (count / total) * 100,
        }))
        .sort((a, b) => b.count - a.count),
      total,
    };
  }

  private computeHistogram(
    values: number[],
    buckets: number
  ): { range: string; count: number }[] {
    if (values.length === 0) return [];

    const min = Math.min(...values);
    const max = Math.max(... values);
    const bucketSize = (max - min) / buckets;

    const histogram: { range: string; count:  number }[] = [];
    
    for (let i = 0; i < buckets; i++) {
      const bucketMin = min + (i * bucketSize);
      const bucketMax = min + ((i + 1) * bucketSize);
      const count = values.filter(v => v >= bucketMin && (i === buckets - 1 ?  v <= bucketMax : v < bucketMax)).length;
      
      histogram.push({
        range: `${this.formatNumber(bucketMin)}-${this.formatNumber(bucketMax)}`,
        count,
      });
    }

    return histogram;
  }

  private average(numbers: number[]): number {
    if (numbers.length === 0) return 0;
    return numbers.reduce((a, b) => a + b, 0) / numbers.length;
  }

  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => current? .[key], obj);
  }

  private formatNumber(num:  number): string {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(0)}K`;
    return num.toFixed(0);
  }

  private objectToDistribution(obj: Record<string, number>): CategoryDistribution {
    const total = Object.values(obj).reduce((a, b) => a + b, 0);
    return {
      categories: Object.entries(obj).map(([category, count]) => ({
        category,
        count,
        percentage: total > 0 ? (count / total) * 100 : 0,
      })),
      total,
    };
  }

  // Insight generation methods
  private generateJobInsights(
    jobs: any[],
    salaryStats: any,
    skillDemand: any[]
  ): JobInsight[] {
    const insights: JobInsight[] = [];

    // Fresh listings insight
    const freshCount = jobs.filter(j => {
      const hours = (Date.now() - new Date(j.postedAt).getTime()) / (1000 * 60 * 60);
      return hours < 24;
    }).length;
    
    if (freshCount > 0) {
      insights.push({
        type: 'opportunity',
        title: 'Fresh Opportunities',
        message: `${freshCount} jobs were posted in the last 24 hours.  Apply early for better chances! `,
        importance: 'high',
      });
    }

    // Salary insight
    if (salaryStats.median > 0) {
      insights.push({
        type: 'trend',
        title: 'Market Salary',
        message: `Median salary for your search is $${this.formatNumber(salaryStats. median)}. ` +
                 `Top 10% earn above $${this.formatNumber(salaryStats.percentiles.p90)}. `,
        importance: 'medium',
        data: salaryStats,
      });
    }

    // Skills insight
    if (skillDemand.length > 0) {
      insights.push({
        type: 'tip',
        title: 'Top Skills in Demand',
        message: `Most requested skills: ${skillDemand. slice(0, 5).map(s => s.skill).join(', ')}`,
        importance: 'medium',
        data: skillDemand,
      });
    }

    // Remote work insight
    const remoteCount = jobs.filter(j => j.remoteType === 'remote').length;
    const remotePercent = (remoteCount / jobs.length) * 100;
    if (remotePercent > 50) {
      insights.push({
        type: 'trend',
        title: 'Remote-Friendly Market',
        message: `${remotePercent. toFixed(0)}% of jobs offer remote work options. `,
        importance: 'low',
      });
    }

    return insights;
  }

  private generateEventInsights(
    events: any[],
    categoryDist: CategoryDistribution,
    busyDays: string[]
  ): EventInsight[] {
    const insights: EventInsight[] = [];

    // Free events
    const freeCount = events. filter(e => ! e.price || e.price === 0).length;
    if (freeCount > 0) {
      insights.push({
        type: 'opportunity',
        title:  'Free Events Available',
        message: `${freeCount} events are completely free! `,
        importance: 'high',
      });
    }

    // Busy days warning
    if (busyDays.length > 0) {
      insights.push({
        type: 'tip',
        title: 'Popular Days',
        message: `${busyDays.length} days have 5+ events. Book early for popular venues!`,
        importance: 'medium',
      });
    }

    // Category insight
    if (categoryDist. categories.length > 0) {
      const topCategory = categoryDist.categories[0];
      insights.push({
        type: 'pattern',
        title: 'Most Common Category',
        message: `${topCategory.category} events make up ${topCategory.percentage.toFixed(0)}% of results.`,
        importance: 'low',
      });
    }

    return insights;
  }

  private generateReviewInsights(places: any[], aspects: any): ReviewInsight[] {
    const insights: ReviewInsight[] = [];

    // Top rated places
    const topRated = places.filter(p => p.rating >= 4.5);
    if (topRated. length > 0) {
      insights.push({
        type: 'opportunity',
        title: 'Highly Rated Options',
        message: `${topRated.length} places have 4.5+ stars. These are your safest bets!`,
        importance: 'high',
      });
    }

    // Aspect analysis
    if (aspects.service?. averageScore < 3.5) {
      insights.push({
        type: 'warning',
        title: 'Service Quality Concern',
        message: 'Average service ratings in this area are below average.  Check recent reviews before visiting.',
        importance: 'medium',
      });
    }

    return insights;
  }

  private generateHousingInsights(
    listings: any[],
    priceStats: any,
    pricePerSqftStats:  any,
    competitiveness:  string
  ): HousingInsight[] {
    const insights: HousingInsight[] = [];

    // Market temperature
    insights.push({
      type: competitiveness === 'hot' ?  'warning' : 'tip',
      title: `${competitiveness. charAt(0).toUpperCase() + competitiveness.slice(1)} Market`,
      message: competitiveness === 'hot'
        ? 'Listings are moving fast! Be prepared to act quickly.'
        : competitiveness === 'cold'
        ? 'Buyers have negotiating power in this market.'
        : 'Market conditions are balanced.',
      importance: competitiveness === 'hot' ? 'high' : 'medium',
    });

    // Price reductions
    const reduced = listings.filter(l => l.priceChange && l.priceChange < 0);
    if (reduced.length > 0) {
      const avgReduction = this.average(reduced.map(l => l.priceChange));
      insights.push({
        type: 'opportunity',
        title: 'Price Reductions Found',
        message: `${reduced.length} listings have reduced prices (avg ${Math.abs(avgReduction).toFixed(0)}% off).`,
        importance: 'high',
      });
    }

    // New listings
    const newCount = listings.filter(l => l. daysOnMarket === 0).length;
    if (newCount > 0) {
      insights.push({
        type: 'opportunity',
        title: 'Fresh Listings',
        message: `${newCount} listings were just posted today! `,
        importance: 'high',
      });
    }

    return insights;
  }

  // Additional helper methods would go here...
  private computeGeoDistribution(items: any[]): any { /* ... */ }
  private computeTimeDistribution(items: any[], field: string): any { /* ... */ }
  private computePostingVelocity(jobs: any[]): any { /* ... */ }
  private computeSalaryTrend(jobs: any[]): any { /* ... */ }
  private groupedStats(items: any[], groupField: string, values: number[]): any { /* ... */ }
  private computePriceDistribution(events: any[]): any { /* ... */ }
  private computeDistanceDistribution(items: any[]): any { /* ... */ }
  private generateDateRecommendations(byDate: Record<string, any[]>): any[] { /* ... */ }
  private computeAspectAnalysis(places: any[]): any { /* ... */ }
  private computePriceComparison(places: any[]): any { /* ... */ }
  private computeNeighborhoodComparison(listings: any[]): any[] { /* ... */ }
  private computeRentVsBuy(medianPrice: number, filters: any): any { /* ... */ }
  private computeValueScores(listings: any[]): any { /* ... */ }
  private computePricePerSqftByArea(listings: any[]): Record<string, number> { /* ... */ }
  private computePriceHistory(listings: any[]): any { /* ... */ }
  private computeInventoryTrend(listings: any[]): any { /* ... */ }
  private computeDOMTrend(listings: any[]): any { /* ... */ }
  private computeNumberDistribution(items: any[], field: string): any { /* ... */ }
}
```

---

## Visualization Components

```typescript
// src/components/analytics/Charts.tsx

// Using Recharts for all visualizations

import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  PieChart, Pie, Cell,
  LineChart, Line,
  ScatterChart, Scatter,
  AreaChart, Area,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer,
} from 'recharts';

// Color palette
const COLORS = {
  primary: '#3b82f6',
  secondary:  '#10b981',
  accent: '#f59e0b',
  danger: '#ef4444',
  neutral: '#6b7280',
  gradient: ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'],
};

// ============================================
// SALARY DISTRIBUTION CHART
// ============================================

interface SalaryDistributionChartProps {
  data: { range: string; count: number }[];
  targetRange?:  { min: number; max: number };
  median?: number;
}

export function SalaryDistributionChart({
  data,
  targetRange,
  median,
}: SalaryDistributionChartProps) {
  return (
    <div className="chart-container">
      <h3 className="chart-title">Salary Distribution</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="range" tick={{ fontSize: 12 }} />
          <YAxis />
          <Tooltip
            formatter={(value:  number) => [`${value} jobs`, 'Count']}
          />
          <Bar
            dataKey="count"
            fill={COLORS.primary}
            radius={[4, 4, 0, 0]}
          />
          {median && (
            <ReferenceLine
              x={median}
              stroke={COLORS.accent}
              strokeDasharray="5 5"
              label={{ value: 'Median', position: 'top' }}
            />
          )}
        </BarChart>
      </ResponsiveContainer>
      {targetRange && (
        <p className="chart-note">
          Your target:  ${targetRange.min. toLocaleString()} - ${targetRange.max.toLocaleString()}
        </p>
      )}
    </div>
  );
}

// ============================================
// CATEGORY BREAKDOWN PIE CHART
// ============================================

interface CategoryPieChartProps {
  data: { category: string; count:  number; percentage: number }[];
  title: string;
  onCategoryClick?:  (category: string) => void;
}

export function CategoryPieChart({
  data,
  title,
  onCategoryClick,
}: CategoryPieChartProps) {
  return (
    <div className="chart-container">
      <h3 className="chart-title">{title}</h3>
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
            onClick={(_, index) => onCategoryClick?.(data[index].category)}
            style={{ cursor: onCategoryClick ? 'pointer' : 'default' }}
          >
            {data.map((_, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS.gradient[index % COLORS.gradient. length]}
              />
            ))}
          </Pie>
          <Tooltip
            formatter={(value: number, name: string) => [
              `${value} (${((value / data.reduce((a, b) => a + b.count, 0)) * 100).toFixed(1)}%)`,
              name
            ]}
          />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

// ============================================
// COMPETITION HEATMAP / SCATTER
// ============================================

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
  return (
    <div className="chart-container">
      <h3 className="chart-title">Salary vs.  Competition</h3>
      <p className="chart-subtitle">
        🎯 Ideal zone: High salary, low competition, fresh posting
      </p>
      <ResponsiveContainer width="100%" height={400}>
        <ScatterChart margin={{ top: 20, right:  20, bottom: 20, left:  20 }}>
          <CartesianGrid />
          <XAxis
            type="number"
            dataKey="competition"
            name="Est. Applicants"
            unit=" applicants"
          />
          <YAxis
            type="number"
            dataKey="salary"
            name="Salary"
            unit="K"
            tickFormatter={(v) => `$${v / 1000}K`}
          />
          <Tooltip
            cursor={{ strokeDasharray: '3 3' }}
            content={({ payload }) => {
              if (!payload? .[0]) return null;
              const d = payload[0].payload;
              return (
                <div className="custom-tooltip">
                  <p className="font-semibold">{d. title}</p>
                  <p>Salary: ${d.salary. toLocaleString()}</p>
                  <p>Est. Applicants: {d. competition}</p>
                  <p>Freshness: {(d.freshness * 100).toFixed(0)}%</p>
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
            y1={data.length > 0 ? Math.max(...data.map(d => d.salary)) * 0.8 : 150000}
            y2={data. length > 0 ? Math. max(...data.map(d => d.salary)) : 200000}
            fill="#10b981"
            fillOpacity={0.1}
            stroke="#10b981"
            strokeDasharray="5 5"
          />
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}

// ============================================
// TREND LINE CHART
// ============================================

interface TrendLineChartProps {
  data: { date: string; value: number }[];
  title:  string;
  valueLabel:  string;
  color?:  string;
  showTrend?: boolean;
}

export function TrendLineChart({
  data,
  title,
  valueLabel,
  color = COLORS.primary,
  showTrend = true,
}: TrendLineChartProps) {
  // Calculate trend line
  const trendData = showTrend ?  calculateTrendLine(data) : null;

  return (
    <div className="chart-container">
      <h3 className="chart-title">{title}</h3>
      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={data} margin={{ top: 5, right: 30, left:  20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" tick={{ fontSize: 12 }} />
          <YAxis />
          <Tooltip />
          <Line
            type="monotone"
            dataKey="value"
            name={valueLabel}
            stroke={color}
            strokeWidth={2}
            dot={{ r: 4 }}
            activeDot={{ r: 6 }}
          />
          {trendData && (
            <Line
              type="linear"
              data={trendData}
              dataKey="value"
              name="Trend"
              stroke={COLORS.accent}
              strokeDasharray="5 5"
              dot={false}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

// ============================================
// RADAR CHART (for aspect comparison)
// ============================================

interface AspectRadarChartProps {
  data: {
    aspect: string;
    score: number;
    benchmark?:  number;
  }[];
  title: string;
}

export function AspectRadarChart({ data, title }: AspectRadarChartProps) {
  return (
    <div className="chart-container">
      <h3 className="chart-title">{title}</h3>
      <ResponsiveContainer width="100%" height={300}>
        <RadarChart data={data}>
          <PolarGrid />
          <PolarAngleAxis dataKey="aspect" />
          <PolarRadiusAxis angle={30} domain={[0, 5]} />
          <Radar
            name="Score"
            dataKey="score"
            stroke={COLORS.primary}
            fill={COLORS. primary}
            fillOpacity={0.5}
          />
          {data[0]?.benchmark !== undefined && (
            <Radar
              name="Area Average"
              dataKey="benchmark"
              stroke={COLORS.neutral}
              fill={COLORS. neutral}
              fillOpacity={0.2}
            />
          )}
          <Legend />
          <Tooltip />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}

// ============================================
// CALENDAR HEATMAP
// ============================================

interface CalendarHeatmapProps {
  data: Record<string, number>; // date -> count
  title:  string;
  onDateClick?:  (date: string) => void;
}

export function CalendarHeatmap({
  data,
  title,
  onDateClick,
}:  CalendarHeatmapProps) {
  // Generate calendar grid for current month
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startDayOfWeek = firstDay.getDay();

  const weeks:  (number | null)[][] = [];
  let currentWeek:  (number | null)[] = new Array(startDayOfWeek).fill(null);

  for (let day = 1; day <= daysInMonth; day++) {
    currentWeek. push(day);
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }
  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) currentWeek.push(null);
    weeks.push(currentWeek);
  }

  const maxCount = Math.max(...Object. values(data), 1);

  const getDateKey = (day: number) => {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  };

  const getIntensity = (count: number) => {
    if (count === 0) return 'bg-gray-100';
    const ratio = count / maxCount;
    if (ratio < 0.25) return 'bg-blue-200';
    if (ratio < 0.5) return 'bg-blue-300';
    if (ratio < 0.75) return 'bg-blue-400';
    return 'bg-blue-500';
  };

  return (
    <div className="chart-container">
      <h3 className="chart-title">{title}</h3>
      <div className="calendar-grid">
        {/* Day headers */}
        <div className="calendar-header">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']. map(day => (
            <div key={day} className="calendar-day-header">{day}</div>
          ))}
        </div>
        
        {/* Calendar body */}
        {weeks.map((week, weekIndex) => (
          <div key={weekIndex} className="calendar-week">
            {week.map((day, dayIndex) => {
              if (day === null) {
                return <div key={dayIndex} className="calendar-day empty" />;
              }
              
              const dateKey = getDateKey(day);
              const count = data[dateKey] || 0;
              
              return (
                <div
                  key={dayIndex}
                  className={`calendar-day ${getIntensity(count)} ${onDateClick ? 'cursor-pointer' : ''}`}
                  onClick={() => onDateClick?.(dateKey)}
                  title={`${dateKey}: ${count} events`}
                >
                  <span className="day-number">{day}</span>
                  {count > 0 && <span className="event-count">{count}</span>}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      
      {/* Legend */}
      <div className="calendar-legend">
        <span>Less</span>
        <div className="legend-scale">
          <div className="bg-gray-100" />
          <div className="bg-blue-200" />
          <div className="bg-blue-300" />
          <div className="bg-blue-400" />
          <div className="bg-blue-500" />
        </div>
        <span>More</span>
      </div>
    </div>
  );
}

// ============================================
// MARKET TEMPERATURE GAUGE
// ============================================

interface MarketGaugeProps {
  temperature: 'hot' | 'warm' | 'cool' | 'cold';
  metric: string;
  value: number;
  context: string;
}

export function MarketGauge({
  temperature,
  metric,
  value,
  context,
}: MarketGaugeProps) {
  const configs = {
    hot: { color: '#ef4444', emoji: '🔥', label:  'Hot Market' },
    warm: { color: '#f59e0b', emoji: '☀️', label: 'Warm Market' },
    cool:  { color: '#3b82f6', emoji: '❄️', label: 'Cool Market' },
    cold: { color: '#6366f1', emoji: '🧊', label: 'Cold Market' },
  };

  const config = configs[temperature];
  const position = { hot: 90, warm: 65, cool: 35, cold: 10 }[temperature];

  return (
    <div className="gauge-container">
      <div className="gauge-header">
        <span className="gauge-emoji">{config.emoji}</span>
        <span className="gauge-label">{config.label}</span>
      </div>
      
      <div className="gauge-bar">
        <div className="gauge-track">
          <div
            className="gauge-fill"
            style={{
              width: `${position}%`,
              backgroundColor: config.color,
            }}
          />
          <div
            className="gauge-indicator"
            style={{ left: `${position}%` }}
          />
        </div>
        <div className="gauge-labels">
          <span>Cold</span>
          <span>Hot</span>
        </div>
      </div>
      
      <div className="gauge-metric">
        <span className="metric-value">{value}</span>
        <span className="metric-label">{metric}</span>
      </div>
      
      <p className="gauge-context">{context}</p>
    </div>
  );
}

// ============================================
// SKILLS DEMAND BAR CHART
// ============================================

interface SkillsDemandChartProps {
  data: { skill: string; count: number; percentage: number }[];
  userSkills?:  string[];
  title?:  string;
}

export function SkillsDemandChart({
  data,
  userSkills = [],
  title = 'Skills in Demand',
}: SkillsDemandChartProps) {
  const chartData = data.map(item => ({
    ... item,
    isUserSkill: userSkills.includes(item.skill),
  }));

  return (
    <div className="chart-container">
      <h3 className="chart-title">{title}</h3>
      <ResponsiveContainer width="100%" height={Math.max(300, data.length * 35)}>
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ top: 5, right: 30, left:  100, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis type="number" />
          <YAxis
            type="category"
            dataKey="skill"
            tick={{ fontSize: 12 }}
            width={90}
          />
          <Tooltip
            formatter={(value:  number, name: string, props:  any) => [
              `${value} jobs (${props.payload.percentage.toFixed(1)}%)`,
              'Demand'
            ]}
          />
          <Bar dataKey="count" radius={[0, 4, 4, 0]}>
            {chartData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={entry.isUserSkill ? COLORS. secondary : COLORS.primary}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      
      {userSkills.length > 0 && (
        <div className="chart-legend">
          <span className="legend-item">
            <span className="legend-color" style={{ backgroundColor: COLORS.secondary }} />
            Your skills
          </span>
          <span className="legend-item">
            <span className="legend-color" style={{ backgroundColor: COLORS. primary }} />
            Other skills
          </span>
        </div>
      )}
    </div>
  );
}

// Helper function for trend line calculation
function calculateTrendLine(data: { date: string; value: number }[]) {
  if (data.length < 2) return null;

  const n = data.length;
  const xSum = (n * (n - 1)) / 2;
  const ySum = data.reduce((sum, d) => sum + d.value, 0);
  const xySum = data.reduce((sum, d, i) => sum + i * d.value, 0);
  const xxSum = data.reduce((sum, _, i) => sum + i * i, 0);

  const slope = (n * xySum - xSum * ySum) / (n * xxSum - xSum * xSum);
  const intercept = (ySum - slope * xSum) / n;

  return [
    { date: data[0].date, value: intercept },
    { date: data[n - 1].date, value: intercept + slope * (n - 1) },
  ];
}
```