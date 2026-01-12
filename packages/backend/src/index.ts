// Backend Entry Point

import express, { type Express } from 'express';
import cors from 'cors';
import { AnalyticsEngine } from './analytics';

const app: Express = express();
const port = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize services
const analyticsEngine = new AnalyticsEngine();

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ============================================
// ANALYTICS ENDPOINTS
// ============================================

/**
 * Compute analytics for search results
 * POST /api/analytics/compute
 */
app.post('/api/analytics/compute', async (req, res) => {
  try {
    const { useCaseId, results, filters } = req.body;

    if (!useCaseId) {
      return res.status(400).json({ error: 'useCaseId is required' });
    }

    if (!results || !Array.isArray(results)) {
      return res.status(400).json({ error: 'results array is required' });
    }

    const analytics = await analyticsEngine.compute(
      useCaseId,
      results,
      filters || {}
    );

    res.json({ success: true, analytics });
  } catch (error) {
    console.error('Analytics computation error:', error);
    res.status(500).json({
      error: 'Failed to compute analytics',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * Get analytics for a specific use case with mock data (for development)
 * GET /api/analytics/demo/:useCaseId
 */
app.get('/api/analytics/demo/:useCaseId', async (req, res) => {
  try {
    const { useCaseId } = req.params;
    
    // Generate mock results for demo
    const mockResults = generateMockResults(useCaseId, 50);
    
    const analytics = await analyticsEngine.compute(
      useCaseId,
      mockResults,
      {}
    );

    res.json({ success: true, analytics, resultCount: mockResults.length });
  } catch (error) {
    console.error('Demo analytics error:', error);
    res.status(500).json({
      error: 'Failed to generate demo analytics',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// ============================================
// MOCK DATA GENERATORS
// ============================================

function generateMockResults(useCaseId: string, count: number): any[] {
  switch (useCaseId) {
    case 'jobs':
      return generateMockJobs(count);
    case 'events':
      return generateMockEvents(count);
    case 'reviews':
      return generateMockReviews(count);
    case 'housing':
      return generateMockHousing(count);
    default:
      return [];
  }
}

function generateMockJobs(count: number) {
  const companies = ['TechCorp', 'DataFlow', 'CloudNine', 'DevStudio', 'AILabs', 'WebWorks'];
  const skills = ['JavaScript', 'TypeScript', 'React', 'Node.js', 'Python', 'AWS', 'Docker', 'Kubernetes', 'SQL', 'GraphQL'];
  const levels = ['entry', 'mid', 'senior', 'lead', 'manager'];
  const remoteTypes = ['remote', 'hybrid', 'onsite'];
  const cities = ['San Francisco', 'New York', 'Austin', 'Seattle', 'Denver', 'Boston'];

  return Array.from({ length: count }, (_, i) => ({
    id: `job-${i}`,
    normalizedData: {
      title: `Software Engineer ${levels[Math.floor(Math.random() * levels.length)]}`,
      company: companies[Math.floor(Math.random() * companies.length)],
      salary: {
        min: 80000 + Math.floor(Math.random() * 80000),
        max: 120000 + Math.floor(Math.random() * 100000),
      },
      experienceLevel: levels[Math.floor(Math.random() * levels.length)],
      remoteType: remoteTypes[Math.floor(Math.random() * remoteTypes.length)],
      skills: skills.slice(0, 3 + Math.floor(Math.random() * 5)),
      location: {
        city: cities[Math.floor(Math.random() * cities.length)],
      },
      postedAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
      estimatedApplicants: Math.floor(Math.random() * 200),
      companySize: ['startup', 'mid', 'enterprise'][Math.floor(Math.random() * 3)],
      industry: ['Technology', 'Finance', 'Healthcare', 'E-commerce'][Math.floor(Math.random() * 4)],
    },
  }));
}

function generateMockEvents(count: number) {
  const categories = ['Music', 'Tech', 'Art', 'Food', 'Sports', 'Networking'];
  const venues = ['Convention Center', 'The Grand Hall', 'City Park', 'Downtown Arena', 'Art Gallery'];

  return Array.from({ length: count }, (_, i) => ({
    id: `event-${i}`,
    normalizedData: {
      title: `Event ${i + 1}`,
      category: categories[Math.floor(Math.random() * categories.length)],
      venueName: venues[Math.floor(Math.random() * venues.length)],
      startDate: new Date(Date.now() + Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
      price: Math.random() > 0.3 ? Math.floor(Math.random() * 100) : 0,
      rating: 3 + Math.random() * 2,
      attendeeCount: Math.floor(Math.random() * 500),
      distance: Math.random() * 20,
    },
  }));
}

function generateMockReviews(count: number) {
  const categories = ['Restaurant', 'Cafe', 'Bar', 'Bakery', 'Food Truck'];
  const priceLevels = ['$', '$$', '$$$', '$$$$'];

  return Array.from({ length: count }, (_, i) => ({
    id: `place-${i}`,
    normalizedData: {
      name: `Place ${i + 1}`,
      category: categories[Math.floor(Math.random() * categories.length)],
      rating: 2.5 + Math.random() * 2.5,
      priceLevel: priceLevels[Math.floor(Math.random() * priceLevels.length)],
      reviewCount: Math.floor(Math.random() * 500),
      distance: Math.random() * 10,
      isOpenNow: Math.random() > 0.3,
      ratingTrend: ['improving', 'stable', 'declining'][Math.floor(Math.random() * 3)],
      aspectRatings: {
        service: 3 + Math.random() * 2,
        quality: 3 + Math.random() * 2,
        value: 3 + Math.random() * 2,
        atmosphere: 3 + Math.random() * 2,
      },
    },
  }));
}

function generateMockHousing(count: number) {
  const propertyTypes = ['House', 'Condo', 'Apartment', 'Townhouse'];
  const neighborhoods = ['Downtown', 'Suburbs', 'Midtown', 'Uptown', 'Waterfront'];

  return Array.from({ length: count }, (_, i) => ({
    id: `listing-${i}`,
    normalizedData: {
      address: `${100 + i} Main Street`,
      price: 200000 + Math.floor(Math.random() * 800000),
      bedrooms: 1 + Math.floor(Math.random() * 5),
      bathrooms: 1 + Math.floor(Math.random() * 3),
      sqft: 800 + Math.floor(Math.random() * 2500),
      propertyType: propertyTypes[Math.floor(Math.random() * propertyTypes.length)],
      neighborhood: neighborhoods[Math.floor(Math.random() * neighborhoods.length)],
      yearBuilt: 1960 + Math.floor(Math.random() * 64),
      daysOnMarket: Math.floor(Math.random() * 90),
      priceChange: Math.random() > 0.7 ? -(Math.random() * 10) : 0,
      listedDate: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toISOString(),
      location: {
        city: neighborhoods[Math.floor(Math.random() * neighborhoods.length)],
      },
    },
  }));
}

// Start server
app.listen(port, () => {
  console.log(`🚀 Backend server running on port ${port}`);
});

export default app;
