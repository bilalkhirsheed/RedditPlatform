import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Service for fetching airline-specific images
 * Uses Google Custom Search API (Google Images) for airline-specific images
 * Falls back to Unsplash API, then default images
 */
class AirlineImageService {
  constructor() {
    this.unsplashAccessKey = process.env.UNSPLASH_ACCESS_KEY;
    this.unsplashBaseUrl = 'https://api.unsplash.com';
    
    // Google Custom Search API for airline images
    this.googleSearchApiKey = process.env.GOOGLE_CUSTOM_SEARCH_API_KEY || process.env.GOOGLE_API_KEY;
    this.googleSearchEngineId = process.env.GOOGLE_CUSTOM_SEARCH_ENGINE_ID || process.env.GOOGLE_SEARCH_ENGINE_ID;
    this.googleSearchBaseUrl = 'https://www.googleapis.com/customsearch/v1';
    
    // Mapping of airline names to better search terms
    this.airlineSearchTerms = {
      'delta': 'Delta Air Lines aircraft',
      'united': 'United Airlines aircraft',
      'american': 'American Airlines aircraft',
      'southwest': 'Southwest Airlines aircraft',
      'jetblue': 'JetBlue Airways aircraft',
      'alaska': 'Alaska Airlines aircraft',
      'emirates': 'Emirates airline aircraft',
      'qatar': 'Qatar Airways aircraft',
      'singapore': 'Singapore Airlines aircraft',
      'lufthansa': 'Lufthansa airline aircraft',
      'british airways': 'British Airways aircraft',
      'air france': 'Air France aircraft',
      'klm': 'KLM Royal Dutch Airlines aircraft',
      'air canada': 'Air Canada aircraft',
      'easyjet': 'EasyJet aircraft',
      'ryanair': 'Ryanair aircraft',
      'spirit': 'Spirit Airlines aircraft',
      'frontier': 'Frontier Airlines aircraft',
      'virgin': 'Virgin Atlantic aircraft',
      'japan airlines': 'Japan Airlines aircraft',
      'ana': 'ANA All Nippon Airways aircraft',
      'cathay pacific': 'Cathay Pacific aircraft',
      'thai airways': 'Thai Airways aircraft',
      'turkish airlines': 'Turkish Airlines aircraft',
      'ethiopian': 'Ethiopian Airlines aircraft',
      'qantas': 'Qantas Airways aircraft',
      'air new zealand': 'Air New Zealand aircraft',
    };
  }

  /**
   * Get search term for airline (optimized for Google Images search)
   * @param {string} airlineName - Name of the airline
   * @returns {string} Optimized search term
   */
  getSearchTerm(airlineName) {
    if (!airlineName) return 'airline aircraft livery';
    
    const lowerName = airlineName.toLowerCase();
    
    // Check if we have a specific mapping - add "livery" for better airline-specific results
    for (const [key, searchTerm] of Object.entries(this.airlineSearchTerms)) {
      if (lowerName.includes(key)) {
        return `${searchTerm} livery`;
      }
    }
    
    // For Google Images: Use airline name + "airline livery" for airline-specific aircraft images
    // Remove common words that might interfere with search
    const cleanName = airlineName.replace(/\s+(airlines?|airways?|air)\s*/gi, '').trim();
    if (cleanName) {
      return `${cleanName} airline livery aircraft`;
    }
    
    // Fallback
    return `${airlineName} airline livery`;
  }

  /**
   * Fetch image from Unsplash
   * @param {string} query - Search query
   * @returns {Promise<string|null>} Image URL or null
   */
  async fetchFromUnsplash(query) {
    if (!this.unsplashAccessKey) {
      // Return null to use default image
      return null;
    }

    try {
      const response = await axios.get(`${this.unsplashBaseUrl}/search/photos`, {
        params: {
          query: query,
          per_page: 1,
          orientation: 'landscape',
          order_by: 'relevance'
        },
        headers: {
          'Authorization': `Client-ID ${this.unsplashAccessKey}`
        },
        timeout: 5000 // 5 second timeout
      });

      if (response.data && response.data.results && response.data.results.length > 0) {
        const photo = response.data.results[0];
        // Return regular URL (not raw) for better performance
        return photo.urls?.regular || photo.urls?.full || null;
      }
    } catch (error) {
      // Silently fail and return null to use default
      console.error('Unsplash API error:', error.message);
    }

    return null;
  }

  /**
   * Fetch image from Google Custom Search (Google Images)
   * @param {string} query - Search query
   * @returns {Promise<string|null>} Image URL or null
   */
  async fetchFromGoogleImages(query) {
    if (!this.googleSearchApiKey || !this.googleSearchEngineId) {
      console.warn('[Airline Image] Google Custom Search API not configured');
      return null;
    }

    try {
      const response = await axios.get(this.googleSearchBaseUrl, {
        params: {
          key: this.googleSearchApiKey,
          cx: this.googleSearchEngineId,
          q: query,
          searchType: 'image',
          num: 1, // Get first result
          safe: 'active',
          imgSize: 'large',
          imgType: 'photo',
          fileType: 'jpg,png',
          rights: 'cc_publicdomain,cc_attribute,cc_sharealike,cc_noncommercial,cc_nonderived'
        },
        timeout: 5000 // 5 second timeout
      });

      if (response.data && response.data.items && response.data.items.length > 0) {
        const image = response.data.items[0];
        return image.link || null;
      }
    } catch (error) {
      console.error('[Airline Image] Google Custom Search error:', error.message);
    }

    return null;
  }

  /**
   * Get airline image using multiple strategies
   * @param {string} airlineName - Name of the airline
   * @param {Object} entityData - Optional entity data (for future use with IATA codes, etc.)
   * @returns {Promise<string>} Image URL (always returns a valid URL)
   */
  async getAirlineImage(airlineName, entityData = {}) {
    if (!airlineName) {
      return this.getDefaultAirlineImage();
    }

    // Strategy 1: Try Google Custom Search (Google Images) - BEST for airline-specific images
    const searchTerm = this.getSearchTerm(airlineName);
    const googleImage = await this.fetchFromGoogleImages(searchTerm);
    
    if (googleImage) {
      console.log(`[Airline Image] ✅ Found Google Images result for: ${airlineName}`);
      return googleImage;
    }

    // Strategy 2: Try Google Images with just airline name
    const simpleGoogleImage = await this.fetchFromGoogleImages(`${airlineName} airline`);
    
    if (simpleGoogleImage) {
      console.log(`[Airline Image] ✅ Found Google Images result (simple search) for: ${airlineName}`);
      return simpleGoogleImage;
    }

    // Strategy 3: Try Unsplash with optimized search term
    const unsplashImage = await this.fetchFromUnsplash(searchTerm);
    
    if (unsplashImage) {
      console.log(`[Airline Image] Found Unsplash image for: ${airlineName}`);
      return unsplashImage;
    }

    // Strategy 4: Try generic airline/aircraft search on Unsplash
    const genericImage = await this.fetchFromUnsplash('airline aircraft');
    
    if (genericImage) {
      console.log(`[Airline Image] Using generic aircraft image for: ${airlineName}`);
      return genericImage;
    }

    // Strategy 5: Always return default airline image (guaranteed to work)
    console.log(`[Airline Image] Using default image for: ${airlineName}`);
    return this.getDefaultAirlineImage();
  }

  /**
   * Get default airline image (high-quality Unsplash image)
   * @returns {string} Default image URL
   */
  getDefaultAirlineImage() {
    // High-quality aircraft/airline image from Unsplash
    // This is a direct link to a curated image
    return 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=800&h=600&fit=crop&auto=format';
  }

  /**
   * Get airline logo URL (for future use with logo APIs)
   * @param {string} airlineName - Name of the airline
   * @returns {string|null} Logo URL or null
   */
  getAirlineLogo(airlineName) {
    // Future: Could integrate with airline logo APIs or CDN
    // For now, return null
    return null;
  }
}

export default new AirlineImageService();

