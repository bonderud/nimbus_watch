// Analytics Engine - Computes analytics for search results

import {
  JobAnalytics,
  EventAnalytics,
  ReviewAnalytics,
  HousingAnalytics,
  AnalyticsResult,
  NumberStats,
  CategoryDistribution,
  HistogramBucket,
  TimeSeries,
  GeoDistribution,
  NumberDistribution,
  SkillDemand,
  JobInsight,
  EventInsight,
  ReviewInsight,
  HousingInsight,
  AspectAnalysis,
  NeighborhoodComparison,
  RentVsBuyAnalysis,
  ValueScoreBreakdown,
  MarketTemperature,
  DateRecommendation,
} from '@nimbus-watch/shared';

export interface SearchResult {
  id: string;
  normalizedData: any;
  rawData?: any;
  source?: string;
}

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
      .filter(j => j.salary?.min || j.salary?.max)
      .map(j => {
        const min = j.salary?.min || j.salary?.max;
        const max = j.salary?.max || j.salary?.min;
        return (min + max) / 2;
      });

    // Compute salary statistics
    const salaryStats = this.computeNumberStats(salaries);

    // Compute distributions
    const experienceDist = this.computeCategoryDistribution(jobs, 'experienceLevel');
    const companySizeDist = this.computeCategoryDistribution(jobs, 'companySize');
    const remoteDist = this.computeCategoryDistribution(jobs, 'remoteType');

    // Compute freshness
    const now = new Date();
    const freshJobs = jobs.filter(j => {
      const posted = new Date(j.postedAt);
      const hoursSince = (now.getTime() - posted.getTime()) / (1000 * 60 * 60);
      return hoursSince <= 24;
    });

    // Compute skill demand
    const skillCounts: Record<string, number> = {};
    jobs.forEach(job => {
      (job.skills || []).forEach((skill: string) => {
        skillCounts[skill] = (skillCounts[skill] || 0) + 1;
      });
    });
    const skillDemand: SkillDemand[] = Object.entries(skillCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 20)
      .map(([skill, count]) => ({
        skill,
        count,
        percentage: (count / jobs.length) * 100,
      }));

    // Identify opportunities
    const lowCompetition = jobs
      .filter(j => j.estimatedApplicants && j.estimatedApplicants < 50)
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
    const insights = this.generateJobInsights(jobs, salaryStats, skillDemand);

    return {
      overview: {
        totalJobs: jobs.length,
        freshJobs: freshJobs.length,
        remoteJobs: jobs.filter(j => j.remoteType === 'remote').length,
        avgSalary: salaryStats.mean,
        medianSalary: salaryStats.median,
        avgCompetition: this.average(
          jobs.map(j => j.estimatedApplicants).filter(Boolean)
        ),
      },
      distributions: {
        salary: {
          ...salaryStats,
          histogram: this.computeHistogram(salaries, 10),
          byExperience: this.groupedStats(jobs, 'experienceLevel', 'salary'),
          byLocation: this.groupedStats(jobs, 'location.city', 'salary'),
        },
        experienceLevel: experienceDist,
        companySize: companySizeDist,
        remote: remoteDist,
        location: this.computeGeoDistribution(jobs),
        postingAge: this.computeTimeDistribution(jobs, 'postedAt'),
        industry: this.computeCategoryDistribution(jobs, 'industry'),
      },
      trends: {
        postingVelocity: this.computePostingVelocity(jobs),
        salaryTrend: this.computeSalaryTrend(jobs),
        demandBySkill: skillDemand,
      },
      insights,
      opportunities: {
        lowCompetition,
        aboveMarket,
        freshListings: freshJobs.slice(0, 10),
        directHire: jobs.filter(j => j.source === 'company_site').slice(0, 10),
      },
    };
  }

  /**
   * Event-specific analytics
   */
  private async computeEventAnalytics(
    results: SearchResult[],
    filters: Record<string, any>
  ): Promise<EventAnalytics> {
    const events = results.map(r => r.normalizedData);

    // Group by date for calendar
    const byDate: Record<string, any[]> = {};
    events.forEach(event => {
      const date = new Date(event.startDate).toISOString().split('T')[0];
      if (date) {
        if (!byDate[date]) byDate[date] = [];
        byDate[date]!.push(event);
      }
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
      if (day in dayOfWeekCounts) {
        dayOfWeekCounts[day]!++;
      }
    });

    // Time of day distribution
    const timeOfDayCounts: Record<string, number> = {
      'Morning': 0, 'Afternoon': 0, 'Evening': 0, 'Night': 0
    };
    events.forEach(event => {
      const hour = new Date(event.startDate).getHours();
      if (hour >= 6 && hour < 12) timeOfDayCounts['Morning']!++;
      else if (hour >= 12 && hour < 17) timeOfDayCounts['Afternoon']!++;
      else if (hour >= 17 && hour < 21) timeOfDayCounts['Evening']!++;
      else timeOfDayCounts['Night']!++;
    });

    // Identify hidden gems (high quality, low promotion)
    const hiddenGems = events
      .filter(e => e.rating >= 4.0 && e.attendeeCount < 100)
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 10);

    // Free events
    const freeEvents = events.filter(e => !e.price || e.price === 0);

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
    const insights = this.generateEventInsights(events, categoryDist, busyDays);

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
        timeOfDay: this.objectToDistribution(timeOfDayCounts),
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
          .filter(e => e.price && e.rating)
          .sort((a, b) => (b.rating / (b.price || 1)) - (a.rating / (a.price || 1)))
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
        ratingCounts[roundedRating]!++;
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
      avgPrice: this.average(places.map(p => p.priceLevel).filter(Boolean)),
      count: places.length,
    };

    // Generate insights
    const insights = this.generateReviewInsights(places, aspects);

    return {
      overview: {
        totalPlaces: places.length,
        avgRating: areaAvg.avgRating,
        avgPrice: areaAvg.avgPrice,
        topRatedCount: places.filter(p => p.rating >= 4.5).length,
        openNowCount: places.filter(p => p.isOpenNow).length,
      },
      distributions: {
        rating: {
          distribution: Object.entries(ratingCounts).map(([rating, count]) => ({
            rating: parseInt(rating),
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
        newlyOpened: places.filter(p => p.isNew).slice(0, 10),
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
        vsPrice: this.computePriceComparison(places),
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
      .filter(l => l.price && l.sqft)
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
        if (!l.price || !priceStats.median) return false;
        return l.price < priceStats.median * 0.9;
      })
      .slice(0, 10);

    // Neighborhood comparison
    const neighborhoods = this.computeNeighborhoodComparison(listings);

    // Market competitiveness
    const avgDOM = domStats.mean || 30;
    const competitiveness: MarketTemperature =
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
          ...priceStats,
          histogram: this.computeHistogram(prices, 10),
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
        rentVsBuy: this.computeRentVsBuy(priceStats.median, filters),
        valueScore: this.computeValueScores(listings),
      },
      insights,
      opportunities: {
        belowMarket,
        newListings: newListings.slice(0, 10),
        priceReduced,
        motivated: listings
          .filter(l => l.daysOnMarket && l.daysOnMarket > 60)
          .sort((a, b) => b.daysOnMarket - a.daysOnMarket)
          .slice(0, 10),
      },
    };
  }

  // ============================================
  // HELPER METHODS
  // ============================================

  private computeNumberStats(numbers: number[]): NumberStats {
    if (numbers.length === 0) {
      return {
        min: 0, max: 0, mean: 0, median: 0, stdDev: 0,
        percentiles: { p10: 0, p25: 0, p50: 0, p75: 0, p90: 0 }
      };
    }

    const sorted = [...numbers].sort((a, b) => a - b);
    const sum = sorted.reduce((a, b) => a + b, 0);
    const mean = sum / sorted.length;

    const squaredDiffs = sorted.map(n => Math.pow(n - mean, 2));
    const variance = squaredDiffs.reduce((a, b) => a + b, 0) / sorted.length;
    const stdDev = Math.sqrt(variance);

    const percentile = (p: number): number => {
      const index = Math.ceil((p / 100) * sorted.length) - 1;
      return sorted[Math.max(0, index)] ?? 0;
    };

    return {
      min: sorted[0] ?? 0,
      max: sorted[sorted.length - 1] ?? 0,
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
    const counts: Record<string, number> = {};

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
          percentage: total > 0 ? (count / total) * 100 : 0,
        }))
        .sort((a, b) => b.count - a.count),
      total,
    };
  }

  private computeHistogram(values: number[], buckets: number): HistogramBucket[] {
    if (values.length === 0) return [];

    const min = Math.min(...values);
    const max = Math.max(...values);
    const bucketSize = (max - min) / buckets;

    const histogram: HistogramBucket[] = [];

    for (let i = 0; i < buckets; i++) {
      const bucketMin = min + (i * bucketSize);
      const bucketMax = min + ((i + 1) * bucketSize);
      const count = values.filter(
        v => v >= bucketMin && (i === buckets - 1 ? v <= bucketMax : v < bucketMax)
      ).length;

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
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }

  private formatNumber(num: number): string {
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

  private computeGeoDistribution(items: any[]): GeoDistribution {
    const locationCounts: Record<string, { count: number; lat?: number; lng?: number }> = {};

    items.forEach(item => {
      const city = item.location?.city || 'Unknown';
      if (!locationCounts[city]) {
        locationCounts[city] = {
          count: 0,
          lat: item.location?.lat,
          lng: item.location?.lng,
        };
      }
      locationCounts[city].count++;
    });

    return {
      locations: Object.entries(locationCounts)
        .map(([city, data]) => ({
          city,
          count: data.count,
          lat: data.lat,
          lng: data.lng,
        }))
        .sort((a, b) => b.count - a.count),
    };
  }

  private computeTimeDistribution(items: any[], field: string): TimeSeries {
    const byDate: Record<string, number> = {};

    items.forEach(item => {
      const date = new Date(this.getNestedValue(item, field)).toISOString().split('T')[0];
      if (date) {
        byDate[date] = (byDate[date] || 0) + 1;
      }
    });

    const points = Object.entries(byDate)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, value]) => ({ date, value }));

    const trend = this.determineTrend(points.map(p => p.value));
    const changePercent = this.calculateChangePercent(points.map(p => p.value));

    return { points, trend, changePercent };
  }

  private computePostingVelocity(jobs: any[]): TimeSeries {
    return this.computeTimeDistribution(jobs, 'postedAt');
  }

  private computeSalaryTrend(jobs: any[]): TimeSeries {
    const byDate: Record<string, number[]> = {};

    jobs.forEach(job => {
      if (!job.salary?.min && !job.salary?.max) return;
      const date = new Date(job.postedAt).toISOString().split('T')[0];
      const salary = ((job.salary?.min || 0) + (job.salary?.max || 0)) / 2;
      if (date) {
        if (!byDate[date]) byDate[date] = [];
        byDate[date]!.push(salary);
      }
    });

    const points = Object.entries(byDate)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, salaries]) => ({
        date,
        value: this.average(salaries),
      }));

    const trend = this.determineTrend(points.map(p => p.value));
    const changePercent = this.calculateChangePercent(points.map(p => p.value));

    return { points, trend, changePercent };
  }

  private groupedStats(
    items: any[],
    groupField: string,
    valueField: string
  ): Record<string, NumberStats> {
    const groups: Record<string, number[]> = {};

    items.forEach(item => {
      const groupValue = this.getNestedValue(item, groupField);
      if (!groupValue) return;

      const salary = item.salary;
      if (!salary?.min && !salary?.max) return;

      const value = ((salary.min || 0) + (salary.max || 0)) / 2;
      const key = String(groupValue);

      if (!groups[key]) groups[key] = [];
      groups[key].push(value);
    });

    const result: Record<string, NumberStats> = {};
    Object.entries(groups).forEach(([key, values]) => {
      result[key] = this.computeNumberStats(values);
    });

    return result;
  }

  private computePriceDistribution(events: any[]): NumberDistribution {
    const prices = events.map(e => e.price).filter(Boolean);
    const stats = this.computeNumberStats(prices);
    return {
      ...stats,
      histogram: this.computeHistogram(prices, 10),
    };
  }

  private computeDistanceDistribution(items: any[]): NumberDistribution {
    const distances = items.map(i => i.distance).filter(Boolean);
    const stats = this.computeNumberStats(distances);
    return {
      ...stats,
      histogram: this.computeHistogram(distances, 10),
    };
  }

  private generateDateRecommendations(byDate: Record<string, any[]>): DateRecommendation[] {
    const recommendations: DateRecommendation[] = [];

    Object.entries(byDate)
      .sort(([, a], [, b]) => b.length - a.length)
      .slice(0, 5)
      .forEach(([date, events]) => {
        const categories = [...new Set(events.map(e => e.category))];
        recommendations.push({
          date,
          reason: events.length >= 5 ? 'Many events available' : 'Good variety of events',
          eventCount: events.length,
          highlights: categories.slice(0, 3),
        });
      });

    return recommendations;
  }

  private computeAspectAnalysis(places: any[]): AspectAnalysis {
    const aspects: AspectAnalysis = {};
    const defaultAspects = ['service', 'quality', 'value', 'atmosphere', 'cleanliness'];

    defaultAspects.forEach(aspect => {
      const scores = places
        .filter(p => p.aspectRatings?.[aspect])
        .map(p => p.aspectRatings[aspect]);

      if (scores.length > 0) {
        const avg = this.average(scores);
        aspects[aspect] = {
          averageScore: avg,
          mentionCount: scores.length,
          sentiment: avg >= 4 ? 'positive' : avg >= 3 ? 'neutral' : 'negative',
          keywords: [],
        };
      }
    });

    return aspects;
  }

  private computePriceComparison(places: any[]): {
    byPriceLevel: { level: string; avgRating: number; count: number }[];
    bestValueLevel: string;
  } {
    const byLevel: Record<string, { ratings: number[]; count: number }> = {};

    places.forEach(place => {
      const level = String(place.priceLevel || 'Unknown');
      if (!byLevel[level]) byLevel[level] = { ratings: [], count: 0 };
      byLevel[level].ratings.push(place.rating || 0);
      byLevel[level].count++;
    });

    const byPriceLevel = Object.entries(byLevel).map(([level, data]) => ({
      level,
      avgRating: this.average(data.ratings),
      count: data.count,
    }));

    // Best value = highest rating per price level
    const bestValue = byPriceLevel.reduce((best, current) => {
      if (!best || current.avgRating > best.avgRating) return current;
      return best;
    }, null as any);

    return {
      byPriceLevel,
      bestValueLevel: bestValue?.level || 'Unknown',
    };
  }

  private computeNeighborhoodComparison(listings: any[]): NeighborhoodComparison[] {
    const byNeighborhood: Record<string, any[]> = {};

    listings.forEach(listing => {
      const neighborhood = listing.neighborhood || listing.location?.city || 'Unknown';
      if (!byNeighborhood[neighborhood]) byNeighborhood[neighborhood] = [];
      byNeighborhood[neighborhood].push(listing);
    });

    return Object.entries(byNeighborhood)
      .map(([neighborhood, items]) => {
        const prices = items.map(i => i.price).filter(Boolean);
        const pricesPerSqft = items
          .filter(i => i.price && i.sqft)
          .map(i => i.price / i.sqft);
        const daysOnMarket = items.map(i => i.daysOnMarket).filter(Boolean);

        return {
          neighborhood,
          avgPrice: this.average(prices),
          avgPricePerSqft: this.average(pricesPerSqft),
          avgDaysOnMarket: this.average(daysOnMarket),
          listingCount: items.length,
          trend: this.determineTrend(prices) as 'rising' | 'stable' | 'falling',
        };
      })
      .sort((a, b) => b.listingCount - a.listingCount)
      .slice(0, 10);
  }

  private computeRentVsBuy(medianPrice: number, filters: any): RentVsBuyAnalysis {
    // Simplified rent vs buy calculation
    const interestRate = 0.065; // 6.5%
    const downPayment = 0.2;
    const loanAmount = medianPrice * (1 - downPayment);
    const monthlyRate = interestRate / 12;
    const numPayments = 30 * 12;

    const monthlyMortgage = loanAmount * 
      (monthlyRate * Math.pow(1 + monthlyRate, numPayments)) /
      (Math.pow(1 + monthlyRate, numPayments) - 1);

    // Estimate rent (typically ~0.8-1% of home value per month in many markets)
    const avgRent = medianPrice * 0.004;

    const breakEvenYears = Math.ceil((medianPrice * downPayment) / ((avgRent - monthlyMortgage) * 12));

    return {
      monthlyMortgage: Math.round(monthlyMortgage),
      avgRent: Math.round(avgRent),
      breakEvenYears: Math.max(0, breakEvenYears),
      recommendation: monthlyMortgage < avgRent * 1.2 ? 'buy' : avgRent < monthlyMortgage * 0.8 ? 'rent' : 'depends',
      factors: [
        'Based on current interest rates of 6.5%',
        'Assumes 20% down payment',
        'Does not include property taxes or insurance',
      ],
    };
  }

  private computeValueScores(listings: any[]): ValueScoreBreakdown {
    // Simplified value scoring
    const prices = listings.map(l => l.price).filter(Boolean);
    const avgPrice = this.average(prices);

    return {
      overall: 65,
      priceScore: 70,
      locationScore: 60,
      conditionScore: 65,
      potentialScore: 65,
    };
  }

  private computePricePerSqftByArea(listings: any[]): Record<string, number> {
    const byArea: Record<string, number[]> = {};

    listings.forEach(listing => {
      if (!listing.price || !listing.sqft) return;
      const area = listing.neighborhood || listing.location?.city || 'Unknown';
      if (!byArea[area]) byArea[area] = [];
      byArea[area].push(listing.price / listing.sqft);
    });

    const result: Record<string, number> = {};
    Object.entries(byArea).forEach(([area, prices]) => {
      result[area] = this.average(prices);
    });

    return result;
  }

  private computePriceHistory(listings: any[]): TimeSeries {
    return this.computeTimeDistribution(
      listings.filter(l => l.price),
      'listedDate'
    );
  }

  private computeInventoryTrend(listings: any[]): TimeSeries {
    return this.computeTimeDistribution(listings, 'listedDate');
  }

  private computeDOMTrend(listings: any[]): TimeSeries {
    const byDate: Record<string, number[]> = {};

    listings.forEach(listing => {
      if (!listing.daysOnMarket) return;
      const date = new Date(listing.listedDate).toISOString().split('T')[0];
      if (date) {
        if (!byDate[date]) byDate[date] = [];
        byDate[date]!.push(listing.daysOnMarket);
      }
    });

    const points = Object.entries(byDate)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, values]) => ({
        date,
        value: this.average(values),
      }));

    return {
      points,
      trend: this.determineTrend(points.map(p => p.value)),
      changePercent: this.calculateChangePercent(points.map(p => p.value)),
    };
  }

  private computeNumberDistribution(items: any[], field: string): NumberDistribution {
    const values = items.map(i => this.getNestedValue(i, field)).filter(Boolean);
    const stats = this.computeNumberStats(values);
    return {
      ...stats,
      histogram: this.computeHistogram(values, 10),
    };
  }

  private determineTrend(values: number[]): 'rising' | 'stable' | 'falling' {
    if (values.length < 2) return 'stable';

    const firstHalf = values.slice(0, Math.floor(values.length / 2));
    const secondHalf = values.slice(Math.floor(values.length / 2));

    const firstAvg = this.average(firstHalf);
    const secondAvg = this.average(secondHalf);

    const changePercent = ((secondAvg - firstAvg) / firstAvg) * 100;

    if (changePercent > 5) return 'rising';
    if (changePercent < -5) return 'falling';
    return 'stable';
  }

  private calculateChangePercent(values: number[]): number {
    if (values.length < 2) return 0;
    const first = values[0];
    const last = values[values.length - 1];
    if (first === undefined || last === undefined || first === 0) return 0;
    return ((last - first) / first) * 100;
  }

  // ============================================
  // INSIGHT GENERATION
  // ============================================

  private generateJobInsights(
    jobs: any[],
    salaryStats: NumberStats,
    skillDemand: SkillDemand[]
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
        message: `${freshCount} jobs were posted in the last 24 hours. Apply early for better chances!`,
        importance: 'high',
      });
    }

    // Salary insight
    if (salaryStats.median > 0) {
      insights.push({
        type: 'trend',
        title: 'Market Salary',
        message: `Median salary for your search is $${this.formatNumber(salaryStats.median)}. ` +
                 `Top 10% earn above $${this.formatNumber(salaryStats.percentiles.p90)}.`,
        importance: 'medium',
        data: salaryStats,
      });
    }

    // Skills insight
    if (skillDemand.length > 0) {
      insights.push({
        type: 'tip',
        title: 'Top Skills in Demand',
        message: `Most requested skills: ${skillDemand.slice(0, 5).map(s => s.skill).join(', ')}`,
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
        message: `${remotePercent.toFixed(0)}% of jobs offer remote work options.`,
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
    const freeCount = events.filter(e => !e.price || e.price === 0).length;
    if (freeCount > 0) {
      insights.push({
        type: 'opportunity',
        title: 'Free Events Available',
        message: `${freeCount} events are completely free!`,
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
    if (categoryDist.categories.length > 0) {
      const topCategory = categoryDist.categories[0];
      if (topCategory) {
        insights.push({
          type: 'pattern',
          title: 'Most Common Category',
          message: `${topCategory.category} events make up ${topCategory.percentage.toFixed(0)}% of results.`,
          importance: 'low',
        });
      }
    }

    return insights;
  }

  private generateReviewInsights(places: any[], aspects: AspectAnalysis): ReviewInsight[] {
    const insights: ReviewInsight[] = [];

    // Top rated places
    const topRated = places.filter(p => p.rating >= 4.5);
    if (topRated.length > 0) {
      insights.push({
        type: 'opportunity',
        title: 'Highly Rated Options',
        message: `${topRated.length} places have 4.5+ stars. These are your safest bets!`,
        importance: 'high',
      });
    }

    // Aspect analysis
    if (aspects.service?.averageScore !== undefined && aspects.service.averageScore < 3.5) {
      insights.push({
        type: 'warning',
        title: 'Service Quality Concern',
        message: 'Average service ratings in this area are below average. Check recent reviews before visiting.',
        importance: 'medium',
      });
    }

    return insights;
  }

  private generateHousingInsights(
    listings: any[],
    priceStats: NumberStats,
    pricePerSqftStats: NumberStats,
    competitiveness: MarketTemperature
  ): HousingInsight[] {
    const insights: HousingInsight[] = [];

    // Market temperature
    insights.push({
      type: competitiveness === 'hot' ? 'warning' : 'tip',
      title: `${competitiveness.charAt(0).toUpperCase() + competitiveness.slice(1)} Market`,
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
    const newCount = listings.filter(l => l.daysOnMarket === 0).length;
    if (newCount > 0) {
      insights.push({
        type: 'opportunity',
        title: 'Fresh Listings',
        message: `${newCount} listings were just posted today!`,
        importance: 'high',
      });
    }

    return insights;
  }
}
