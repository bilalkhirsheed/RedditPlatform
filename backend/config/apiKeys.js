// API Keys Configuration
// Add these to your .env file

export const API_KEYS = {
  // Google APIs
  GOOGLE_MAPS_API_KEY: process.env.GOOGLE_MAPS_API_KEY,
  GOOGLE_PLACES_API_KEY: process.env.GOOGLE_PLACES_API_KEY,
  
  // Travel APIs
  BOOKING_COM_API_KEY: process.env.BOOKING_COM_API_KEY,
  
  // Reddit API
  REDDIT_CLIENT_ID: process.env.REDDIT_CLIENT_ID,
  REDDIT_CLIENT_SECRET: process.env.REDDIT_CLIENT_SECRET,
  REDDIT_USER_AGENT: process.env.REDDIT_USER_AGENT || 'RedditTravelPlatform/1.0'
};

// Ranking Configuration
export const RANKING_CONFIG = {
  MIN_MENTIONS: parseInt(process.env.MIN_MENTIONS) || 10,
  RECENCY_WINDOW_MONTHS: parseInt(process.env.RECENCY_WINDOW_MONTHS) || 18,
  KARMA_THRESHOLD: parseInt(process.env.KARMA_THRESHOLD) || 5,
  CONFIDENCE_THRESHOLD: parseFloat(process.env.CONFIDENCE_THRESHOLD) || 0.85
};

// NLP Service URLs
export const NLP_SERVICES = {
  ENTITY_API_URL: process.env.ENTITY_API_URL || 'http://localhost:8001',
  SENTIMENT_API_URL: process.env.SENTIMENT_API_URL || 'http://localhost:8002'
};
