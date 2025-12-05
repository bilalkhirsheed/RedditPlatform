/**
 * Global API Configuration
 * 
 * This file centralizes all API endpoint URLs.
 * Update the API_URL here to change the backend server address for all API calls.
 */

// Base API URL - can be overridden by environment variable
export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// API Endpoints
export const API_ENDPOINTS = {
  // Authentication
  AUTH: {
    SIGNUP: `${API_URL}/api/auth/signup`,
    LOGIN: `${API_URL}/api/auth/login`,
    ME: `${API_URL}/api/auth/me`,
    LOGOUT: `${API_URL}/api/auth/logout`,
  },
  
  // Newsletter
  NEWSLETTER: {
    SUBSCRIBE: `${API_URL}/api/newsletter/subscribe`,
    UNSUBSCRIBE: `${API_URL}/api/newsletter/unsubscribe`,
    STATUS: `${API_URL}/api/newsletter/status`,
  },
  
  // Entities
  ENTITIES: {
    LIST: `${API_URL}/api/entities`,
    DETAIL: (slug) => `${API_URL}/api/entities/${slug}`,
    REVIEWS: (slug) => `${API_URL}/api/entities/${slug}/reviews`,
  },
  
  // Search
  SEARCH: {
    SEARCH: `${API_URL}/api/search`,
    AUTOCOMPLETE: (query, limit = 10, refresh = false) => {
      const url = `${API_URL}/api/search/autocomplete?q=${encodeURIComponent(query)}&limit=${limit}`;
      return refresh ? `${url}&refresh=true` : url;
    },
  },
  
  // Lists Directory
  LISTS: {
    ALL: `${API_URL}/api/lists`,
  },
};

// Helper function to get full API URL
export const getApiUrl = (endpoint) => {
  return `${API_URL}${endpoint}`;
};

// Export default API_URL for backward compatibility
export default API_URL;

