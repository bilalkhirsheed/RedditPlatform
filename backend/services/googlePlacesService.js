import axios from 'axios';
import dotenv from 'dotenv';
import airlineImageService from './airlineImageService.js';

dotenv.config();

class GooglePlacesService {
  constructor() {
    this.apiKey = process.env.GOOGLE_PLACES_API_KEY || process.env.GOOGLE_MAPS_API_KEY;
    this.baseUrl = 'https://maps.googleapis.com/maps/api';
  }

  /**
   * Get photo URL from Google Places API
   * @param {string} photoReference - Photo reference from Google Places
   * @param {number} maxWidth - Maximum width (default: 800)
   * @param {number} maxHeight - Maximum height (default: 600)
   * @returns {string|null} Photo URL or null if no API key
   */
  getPhotoUrl(photoReference, maxWidth = 800, maxHeight = 600) {
    if (!this.apiKey || !photoReference) {
      return null;
    }

    return `${this.baseUrl}/place/photo?maxwidth=${maxWidth}&maxheight=${maxHeight}&photoreference=${photoReference}&key=${this.apiKey}`;
  }

  /**
   * Get place details including photos
   * @param {string} placeId - Google Places place ID
   * @returns {Promise<Object|null>} Place details with photos or null
   */
  async getPlaceDetails(placeId) {
    if (!this.apiKey || !placeId) {
      return null;
    }

    try {
      const response = await axios.get(`${this.baseUrl}/place/details/json`, {
        params: {
          place_id: placeId,
          fields: 'name,formatted_address,geometry,types,rating,user_ratings_total,photos,website',
          key: this.apiKey
        }
      });

      if (response.data.status === 'OK' && response.data.result) {
        const place = response.data.result;
        
        // Extract photo references
        const photos = place.photos ? place.photos.map(photo => ({
          reference: photo.photo_reference,
          width: photo.width,
          height: photo.height,
          url: this.getPhotoUrl(photo.photo_reference, 800, 600)
        })) : [];

        return {
          name: place.name,
          address: place.formatted_address,
          coordinates: place.geometry?.location ? {
            lat: place.geometry.location.lat,
            lng: place.geometry.location.lng
          } : null,
          types: place.types || [],
          rating: place.rating || null,
          userRatingsTotal: place.user_ratings_total || 0,
          photos: photos,
          primaryPhoto: photos.length > 0 ? photos[0].url : null,
          website: place.website || null
        };
      }
    } catch (error) {
      console.error('Google Places Details API error:', error.message);
    }

    return null;
  }

  /**
   * Search for a place and get its photos
   * @param {string} query - Search query (entity name)
   * @param {Object} location - Optional location {lat, lng}
   * @returns {Promise<Object|null>} Place with photos or null
   */
  async searchPlaceWithPhotos(query, location = null) {
    if (!this.apiKey) {
      console.warn('Google Places API key not configured');
      return null;
    }

    try {
      // First, find the place
      const findParams = {
        input: query,
        inputtype: 'textquery',
        fields: 'place_id,name,formatted_address,geometry,types,photos',
        key: this.apiKey
      };

      if (location) {
        findParams.locationbias = `point:${location.lat},${location.lng}`;
      }

      const findResponse = await axios.get(
        `${this.baseUrl}/place/findplacefromtext/json`,
        { params: findParams }
      );

      if (findResponse.data.status === 'OK' && findResponse.data.candidates?.length > 0) {
        const placeId = findResponse.data.candidates[0].place_id;
        
        // Get full details including photos
        return await this.getPlaceDetails(placeId);
      }
    } catch (error) {
      console.error('Google Places search error:', error.message);
    }

    return null;
  }

  /**
   * Get image for an entity (searches and returns primary photo)
   * @param {string} entityName - Name of the entity
   * @param {Object} entityLocation - Optional location {lat, lng}
   * @param {string} existingPlaceId - Optional existing Google Places ID
   * @param {string} entityCategory - Optional entity category (e.g., 'airline')
   * @param {Object} entityData - Optional full entity data
   * @returns {Promise<string|null>} Photo URL or null
   */
  async getEntityImage(entityName, entityLocation = null, existingPlaceId = null, entityCategory = null, entityData = {}) {
    try {
      // PRIORITY 1: Special handling for airlines - ALWAYS use airline image service first
      // IMPORTANT: Only treat as airline if category/type explicitly says 'airline' OR
      // if name-based detection confirms it AND it's not a non-airline entity
      const explicitCategory = entityCategory || entityData.category;
      const explicitType = entityData.type;
      const lowerName = entityName ? entityName.toLowerCase() : '';
      
      // Check if it's explicitly NOT an airline (has non-airline keywords in name)
      const isNonAirlineEntity = lowerName.includes('hotel') || lowerName.includes('resort') || 
                                 lowerName.includes('hostel') || lowerName.includes('destination') ||
                                 lowerName.includes('cruise') || lowerName.includes('activity') ||
                                 lowerName.includes('inn') || lowerName.includes('city');
      
      // Only treat as airline if:
      // 1. Category/type explicitly says 'airline' AND it's not a non-airline entity, OR
      // 2. Name-based detection says it's an airline AND category/type is not explicitly non-airline AND it's not a non-airline entity
      const isExplicitlyAirline = (explicitCategory === 'airline' || explicitType === 'airline') && !isNonAirlineEntity;
      const isNameBasedAirline = !isNonAirlineEntity && 
                                  (explicitCategory !== 'hotel' && explicitCategory !== 'destination' && 
                                   explicitCategory !== 'cruise' && explicitCategory !== 'activity' &&
                                   explicitType !== 'hotel' && explicitType !== 'destination' &&
                                   explicitType !== 'cruise' && explicitType !== 'activity') &&
                                  (entityName && this.isAirlineName(entityName));
      
      const isAirline = isExplicitlyAirline || isNameBasedAirline;
      
      // Debug logging for Alaska hotel issue
      if (lowerName.includes('alaska')) {
        console.log(`[Airline Detection] 🔍 Checking "${entityName}": category=${explicitCategory}, type=${explicitType}, isNonAirlineEntity=${isNonAirlineEntity}, isExplicitlyAirline=${isExplicitlyAirline}, isNameBasedAirline=${isNameBasedAirline}, isAirline=${isAirline}`);
      }
      
      if (isAirline) {
        console.log(`[Airline Image] ✅ Detected airline: ${entityName} (category: ${explicitCategory}, type: ${explicitType})`);
        const airlineImage = await airlineImageService.getAirlineImage(entityName, entityData);
        if (airlineImage) {
          console.log(`[Airline Image] ✅ Successfully fetched airline image for ${entityName}`);
          return airlineImage;
        }
        // If airline service returns null, return default airline image
        console.log(`[Airline Image] ⚠️ Using default airline image for ${entityName}`);
        return airlineImageService.getDefaultAirlineImage();
      }

      // PRIORITY 2: For non-airlines, use Google Places API
      let placeDetails = null;

      // If we have an existing place ID, use it directly
      if (existingPlaceId) {
        placeDetails = await this.getPlaceDetails(existingPlaceId);
      }

      // If no place details yet, search for the place
      if (!placeDetails) {
        placeDetails = await this.searchPlaceWithPhotos(entityName, entityLocation);
      }

      if (placeDetails?.primaryPhoto) {
        return placeDetails.primaryPhoto;
      }

      // Return null to let the controller handle default images
      return null;
    } catch (error) {
      console.error('Error getting entity image:', error.message);
      return null;
    }
  }

  /**
   * Check if entity name suggests it's an airline
   * @param {string} name - Entity name
   * @returns {boolean}
   */
  isAirlineName(name) {
    if (!name) return false;
    const lowerName = name.toLowerCase().trim();
    
    // EXCLUDE non-airline entities first (hotels, destinations, etc.)
    const nonAirlineKeywords = ['hotel', 'resort', 'hostel', 'inn', 'destination', 'city', 'cruise', 'ship', 'activity', 'tour'];
    if (nonAirlineKeywords.some(keyword => lowerName.includes(keyword))) {
      return false; // Definitely not an airline if it contains these keywords
    }
    
    // Specific airline name patterns (must be exact or part of airline name)
    const specificAirlines = [
      'alaska airlines', 'alaska air', // Alaska Airlines (specific)
      'delta airlines', 'delta air',
      'united airlines', 'united air',
      'american airlines', 'american air',
      'southwest airlines', 'southwest air',
      'jetblue airways', 'jetblue air',
      'emirates airlines', 'emirates air',
      'qatar airways', 'qatar air',
      'singapore airlines', 'singapore air',
      'lufthansa airlines', 'lufthansa air',
      'british airways',
      'air france',
      'klm royal dutch airlines', 'klm airlines',
      'air canada',
      'japan airlines', 'japan air',
      'turkish airlines', 'turkish air',
      'ethiopian airlines', 'ethiopian air',
      'qantas airways', 'qantas air',
      'air new zealand',
      'cathay pacific',
      'thai airways',
      'turkish airlines',
      'egyptair',
      'easyjet',
      'ryanair',
      'spirit airlines', 'spirit air',
      'frontier airlines', 'frontier air',
      'virgin airlines', 'virgin air', 'virgin atlantic',
      'allegiant air',
      'jetstar',
      'vueling',
      'iberia',
      'swiss air',
      'austrian airlines',
      'sas scandinavian',
      'finnair'
    ];
    
    // Check if name matches specific airline patterns
    const matchesSpecificAirline = specificAirlines.some(airline => lowerName.includes(airline));
    if (matchesSpecificAirline) {
      return true;
    }
    
    // Generic airline keywords (only if not excluded above)
    const airlineKeywords = [
      'airlines', 'airline', 'airways', 'aviation'
    ];
    
    // Check if name contains generic airline keywords
    const hasKeyword = airlineKeywords.some(keyword => lowerName.includes(keyword));
    
    // Also check for common airline patterns
    const airlinePatterns = [
      /^[A-Z]{2,3}\s+(airlines?|airways?)/i, // e.g., "AA Airlines", "DL Airways"
      /airlines?$/i, // Ends with "airline" or "airlines"
      /airways?$/i, // Ends with "airway" or "airways"
    ];
    
    const matchesPattern = airlinePatterns.some(pattern => pattern.test(name));
    
    return hasKeyword || matchesPattern;
  }
}

export default new GooglePlacesService();

