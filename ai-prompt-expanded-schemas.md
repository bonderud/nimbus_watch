## Additional Use Case Schemas

### Reviews & Recommendations Schema

```typescript
const reviewsSchema:  FilterSchema = {
  useCaseId: 'reviews',
  useCaseName: 'Reviews & Recommendations',
  description: 'Find the best places, products, and services',
  icon: '⭐',
  filters: [
    // BASIC FILTERS
    {
      id: 'reviewCategory',
      label: 'What are you looking for?',
      type: 'single_select',
      category: 'basic',
      required: true,
      config: {
        options: [
          { value: 'restaurants', label: 'Restaurants & Dining', icon: '🍽️' },
          { value: 'bars', label: 'Bars & Nightlife', icon: '🍸' },
          { value: 'coffee', label: 'Coffee Shops & Cafes', icon: '☕' },
          { value: 'hotels', label: 'Hotels & Lodging', icon: '🏨' },
          { value: 'attractions', label: 'Attractions & Things to Do', icon: '🎢' },
          { value: 'services', label: 'Local Services', icon: '🔧' },
          { value:  'healthcare', label: 'Healthcare & Wellness', icon: '🏥' },
          { value: 'shopping', label: 'Shopping & Retail', icon:  '🛍️' },
          { value: 'automotive', label: 'Automotive', icon: '🚗' },
          { value: 'fitness', label: 'Fitness & Gyms', icon: '💪' },
          { value: 'beauty', label: 'Beauty & Spas', icon: '💅' },
          { value: 'pets', label: 'Pet Services', icon: '🐕' },
        ]
      },
      semanticDescription: 'The category of place or service to find reviews for',
      synonyms: ['category', 'type', 'looking for', 'find'],
      exampleValues: ['restaurants', 'coffee shops', 'mechanics']
    },
    {
      id: 'location',
      label: 'Location',
      type: 'location',
      category: 'basic',
      required: true,
      config: {
        defaultRadius: 5,
        radiusOptions: [1, 2, 5, 10, 25]
      },
      semanticDescription: 'Where to search for places',
      synonyms:  ['near', 'around', 'in', 'close to'],
      exampleValues:  ['near me', 'downtown', 'walking distance']
    },
    {
      id: 'minRating',
      label: 'Minimum Rating',
      type:  'single_select',
      category: 'basic',
      required: false,
      config: {
        options: [
          { value:  'any', label: 'Any Rating' },
          { value: '3. 0', label: '3.0+ ⭐⭐⭐' },
          { value: '3.5', label: '3.5+ ⭐⭐⭐½' },
          { value: '4.0', label: '4.0+ ⭐⭐⭐⭐' },
          { value: '4.5', label: '4.5+ ⭐⭐⭐⭐½' },
        ]
      },
      semanticDescription: 'Minimum star rating to include',
      synonyms: ['rating', 'stars', 'score', 'quality'],
      exampleValues: ['at least 4 stars', 'highly rated', '4.5+']
    },
    {
      id: 'priceLevel',
      label: 'Price Level',
      type: 'multi_select',
      category: 'basic',
      required: false,
      config: {
        options: [
          { value:  '1', label: '$ - Budget', icon: '💵' },
          { value: '2', label: '$$ - Moderate', icon: '💵💵' },
          { value:  '3', label: '$$$ - Upscale', icon: '💵💵💵' },
          { value: '4', label: '$$$$ - Fine Dining', icon: '💵💵💵💵' },
        ]
      },
      semanticDescription: 'Price range of the establishment',
      synonyms: ['price', 'cost', 'expensive', 'cheap', 'budget', 'affordable'],
      exampleValues: ['cheap', 'mid-range', 'fancy']
    },
    {
      id: 'openNow',
      label: 'Open Now',
      type: 'boolean',
      category: 'basic',
      required: false,
      semanticDescription: 'Only show places currently open',
      synonyms: ['open', 'currently open', 'open right now'],
      exampleValues:  ['open now', 'currently open']
    },
    {
      id: 'cuisineType',
      label: 'Cuisine Type',
      type: 'multi_select',
      category: 'basic',
      required: false,
      helpText: 'Only applicable for restaurants',
      config: {
        options: [
          { value: 'american', label: 'American' },
          { value: 'italian', label: 'Italian' },
          { value: 'mexican', label: 'Mexican' },
          { value: 'chinese', label: 'Chinese' },
          { value: 'japanese', label: 'Japanese' },
          { value: 'thai', label: 'Thai' },
          { value: 'indian', label: 'Indian' },
          { value: 'mediterranean', label: 'Mediterranean' },
          { value: 'korean', label: 'Korean' },
          { value: 'vietnamese', label: 'Vietnamese' },
          { value: 'french', label: 'French' },
          { value: 'seafood', label: 'Seafood' },
          { value:  'steakhouse', label: 'Steakhouse' },
          { value: 'vegetarian', label: 'Vegetarian/Vegan' },
          { value: 'breakfast', label: 'Breakfast & Brunch' },
        ],
        allowCustom: true
      },
      semanticDescription:  'Type of food or cuisine',
      synonyms:  ['cuisine', 'food type', 'style'],
      exampleValues: ['Italian', 'sushi', 'Mexican food']
    },
    // ADVANCED FILTERS
    {
      id: 'minReviewCount',
      label: 'Minimum Reviews',
      type: 'single_select',
      category: 'advanced',
      required: false,
      helpText: 'Places with more reviews tend to be more reliable',
      config: {
        options: [
          { value: 'any', label: 'Any' },
          { value: '10', label: '10+ reviews' },
          { value: '50', label: '50+ reviews' },
          { value: '100', label: '100+ reviews' },
          { value: '500', label:  '500+ reviews (Very Popular)' },
        ]
      },
      semanticDescription: 'Minimum number of reviews',
      synonyms: ['reviews', 'popular', 'well-reviewed'],
      exampleValues: ['popular', 'lots of reviews', 'well-known']
    },
    {
      id: 'recentReviewsOnly',
      label: 'Recent Reviews Quality',
      type: 'single_select',
      category: 'advanced',
      required: false,
      helpText: 'Focus on recent review sentiment',
      config: {
        options: [
          { value:  'any', label: 'Use all reviews' },
          { value:  '6months', label: 'Emphasize last 6 months' },
          { value: '3months', label: 'Emphasize last 3 months' },
          { value: 'improving', label: 'Recently improving ratings' },
          { value: 'consistent', label: 'Consistently high ratings' },
        ]
      },
      semanticDescription: 'How to weight recent vs older reviews',
      synonyms: ['recent', 'lately', 'recently', 'current quality'],
      exampleValues: ['good recently', 'consistent quality']
    },
    {
      id: 'amenities',
      label: 'Amenities & Features',
      type: 'multi_select',
      category: 'advanced',
      required: false,
      config: {
        options: [
          { value: 'wifi', label: 'Free WiFi', icon: '📶' },
          { value: 'parking', label: 'Parking Available', icon: '🅿️' },
          { value: 'outdoor', label: 'Outdoor Seating', icon: '🌳' },
          { value:  'delivery', label: 'Delivery', icon: '🚗' },
          { value: 'takeout', label: 'Takeout', icon: '📦' },
          { value: 'reservations', label: 'Takes Reservations', icon: '📅' },
          { value: 'wheelchair', label: 'Wheelchair Accessible', icon: '♿' },
          { value:  'kids', label: 'Good for Kids', icon: '👶' },
          { value: 'groups', label: 'Good for Groups', icon: '👥' },
          { value:  'romantic', label: 'Romantic', icon: '💕' },
          { value: 'latenight', label: 'Late Night', icon: '🌙' },
          { value:  'happyhour', label: 'Happy Hour', icon: '🍻' },
        ]
      },
      semanticDescription: 'Specific features or amenities required',
      synonyms: ['features', 'has', 'offers', 'with'],
      exampleValues: ['outdoor seating', 'good for groups', 'has wifi']
    },
    {
      id: 'aspectRatings',
      label: 'Specific Aspect Ratings',
      type: 'nested',
      category: 'advanced',
      required: false,
      helpText: 'Filter by specific aspects mentioned in reviews',
      config: {
        children: [
          {
            id: 'aspectRatings. food',
            label: 'Food Quality',
            type: 'number_range',
            config: { min: 1, max: 5, step: 0.5 }
          },
          {
            id: 'aspectRatings.service',
            label: 'Service',
            type: 'number_range',
            config: { min: 1, max: 5, step: 0.5 }
          },
          {
            id: 'aspectRatings.ambiance',
            label: 'Ambiance',
            type:  'number_range',
            config: { min: 1, max: 5, step: 0.5 }
          },
          {
            id: 'aspectRatings.value',
            label: 'Value for Money',
            type: 'number_range',
            config:  { min: 1, max:  5, step: 0.5 }
          },
        ]
      },
      semanticDescription: 'Ratings for specific aspects like food, service, ambiance',
      synonyms: ['food quality', 'service', 'atmosphere'],
      exampleValues: ['great food', 'good service', 'nice ambiance']
    },
    {
      id: 'hiddenGems',
      label: 'Hidden Gems Mode',
      type: 'boolean',
      category: 'advanced',
      required: false,
      helpText: 'Find highly-rated places that are less well-known',
      semanticDescription: '