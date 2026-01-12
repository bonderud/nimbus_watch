// Analytics Types for all use cases

// ============================================
// COMMON TYPES
// ============================================

export interface NumberStats {
  min: number;
  max: number;
  mean: number;
  median: number;
  stdDev: number;
  percentiles: {
    p10: number;
    p25: number;
    p50: number;
    p75: number;
    p90: number;
  };
}

export interface HistogramBucket {
  range: string;
  count: number;
}

export interface CategoryDistribution {
  categories: {
    category: string;
    count: number;
    percentage: number;
  }[];
  total: number;
}

export interface NumberDistribution extends NumberStats {
  histogram: HistogramBucket[];
}

export interface TimeSeries {
  points: { date: string; value: number }[];
  trend: 'rising' | 'stable' | 'falling';
  changePercent: number;
}

export interface GeoDistribution {
  locations: {
    city: string;
    state?: string;
    country?: string;
    count: number;
    lat?: number;
    lng?: number;
  }[];
}

export type InsightType = 'opportunity' | 'trend' | 'tip' | 'warning' | 'pattern';
export type InsightImportance = 'high' | 'medium' | 'low';

export interface BaseInsight {
  type: InsightType;
  title: string;
  message: string;
  importance: InsightImportance;
  data?: any;
}

// ============================================
// JOB ANALYTICS
// ============================================

export interface JobInsight extends BaseInsight {}

export interface SkillDemand {
  skill: string;
  count: number;
  percentage: number;
}

export interface SalaryDistribution extends NumberStats {
  histogram: HistogramBucket[];
  byExperience: Record<string, NumberStats>;
  byLocation: Record<string, NumberStats>;
}

export interface JobAnalytics {
  overview: {
    totalJobs: number;
    freshJobs: number;
    remoteJobs: number;
    avgSalary: number;
    medianSalary: number;
    avgCompetition: number;
  };

  distributions: {
    salary: SalaryDistribution;
    experienceLevel: CategoryDistribution;
    companySize: CategoryDistribution;
    remote: CategoryDistribution;
    location: GeoDistribution;
    postingAge: TimeSeries;
    industry: CategoryDistribution;
  };

  trends: {
    postingVelocity: TimeSeries;
    salaryTrend: TimeSeries;
    demandBySkill: SkillDemand[];
  };

  insights: JobInsight[];

  opportunities: {
    lowCompetition: any[];
    aboveMarket: any[];
    freshListings: any[];
    directHire: any[];
  };
}

// ============================================
// EVENT ANALYTICS
// ============================================

export interface EventInsight extends BaseInsight {}

export interface CalendarData {
  byDate: Record<string, any[]>;
  busyDays: string[];
  recommendations: DateRecommendation[];
}

export interface DateRecommendation {
  date: string;
  reason: string;
  eventCount: number;
  highlights: string[];
}

export interface EventAnalytics {
  overview: {
    totalEvents: number;
    freeEvents: number;
    thisWeekend: number;
    avgPrice: number;
    nearbyCount: number;
  };

  distributions: {
    category: CategoryDistribution;
    price: NumberDistribution;
    dayOfWeek: CategoryDistribution;
    timeOfDay: CategoryDistribution;
    venue: CategoryDistribution;
    distance: NumberDistribution;
  };

  calendar: CalendarData;

  insights: EventInsight[];

  opportunities: {
    hiddenGems: any[];
    bestValue: any[];
    lastMinute: any[];
    uniqueExperiences: any[];
  };
}

// ============================================
// REVIEW ANALYTICS
// ============================================

export interface ReviewInsight extends BaseInsight {}

export interface AspectAnalysis {
  [aspect: string]: {
    averageScore: number;
    mentionCount: number;
    sentiment: 'positive' | 'neutral' | 'negative';
    keywords: string[];
  };
}

export interface RatingDistribution {
  distribution: { rating: number; count: number }[];
  average: number;
}

export interface AreaComparison {
  yourResults: {
    avgRating: number;
    avgPrice: number;
    count: number;
  };
  areaAverage: {
    avgRating: number;
    avgPrice: number;
    count: number;
  };
  insight: string;
}

export interface PriceComparison {
  byPriceLevel: {
    level: string;
    avgRating: number;
    count: number;
  }[];
  bestValueLevel: string;
}

export interface ReviewAnalytics {
  overview: {
    totalPlaces: number;
    avgRating: number;
    avgPrice: number;
    topRatedCount: number;
    openNowCount: number;
  };

  distributions: {
    rating: RatingDistribution;
    priceLevel: CategoryDistribution;
    category: CategoryDistribution;
    distance: NumberDistribution;
  };

  aspects: AspectAnalysis;

  trends: {
    recentlyImproved: any[];
    recentlyDeclined: any[];
    newlyOpened: any[];
    consistentQuality: any[];
  };

  insights: ReviewInsight[];

  comparisons: {
    vsArea: AreaComparison;
    vsPrice: PriceComparison;
  };
}

// ============================================
// HOUSING ANALYTICS
// ============================================

export interface HousingInsight extends BaseInsight {}

export interface NeighborhoodComparison {
  neighborhood: string;
  avgPrice: number;
  avgPricePerSqft: number;
  avgDaysOnMarket: number;
  listingCount: number;
  trend: 'rising' | 'stable' | 'falling';
}

export interface RentVsBuyAnalysis {
  monthlyMortgage: number;
  avgRent: number;
  breakEvenYears: number;
  recommendation: 'buy' | 'rent' | 'depends';
  factors: string[];
}

export interface ValueScoreBreakdown {
  overall: number;
  priceScore: number;
  locationScore: number;
  conditionScore: number;
  potentialScore: number;
}

export type MarketTemperature = 'hot' | 'warm' | 'cool' | 'cold';

export interface HousingAnalytics {
  overview: {
    totalListings: number;
    avgPrice: number;
    medianPrice: number;
    avgPricePerSqft: number;
    newListings24h: number;
    avgDaysOnMarket: number;
  };

  distributions: {
    price: NumberDistribution;
    bedrooms: CategoryDistribution;
    bathrooms: CategoryDistribution;
    sqft: NumberDistribution;
    propertyType: CategoryDistribution;
    yearBuilt: NumberDistribution;
  };

  market: {
    pricePerSqftByArea: Record<string, number>;
    priceHistory: TimeSeries;
    inventoryTrend: TimeSeries;
    daysOnMarketTrend: TimeSeries;
    competitiveness: MarketTemperature;
  };

  comparisons: {
    vsNeighborhood: NeighborhoodComparison[];
    rentVsBuy: RentVsBuyAnalysis;
    valueScore: ValueScoreBreakdown;
  };

  insights: HousingInsight[];

  opportunities: {
    belowMarket: any[];
    newListings: any[];
    priceReduced: any[];
    motivated: any[];
  };
}

// ============================================
// UNION TYPE
// ============================================

export type AnalyticsResult = 
  | JobAnalytics 
  | EventAnalytics 
  | ReviewAnalytics 
  | HousingAnalytics;

export type UseCaseAnalytics = {
  jobs: JobAnalytics;
  events: EventAnalytics;
  reviews: ReviewAnalytics;
  housing: HousingAnalytics;
};
