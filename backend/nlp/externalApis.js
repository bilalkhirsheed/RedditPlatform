import axios from 'axios';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';

// Load environment variables from repository root (ensure running from /backend/nlp works)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

class ExternalApisService {
  constructor() {
    this.bookingComApiKey = process.env.BOOKING_COM_API_KEY;
    this.googlePlacesApiKey = process.env.GOOGLE_PLACES_API_KEY || process.env.GOOGLE_MAPS_API_KEY;
    
    console.log('🔑 External APIs Key Status:');
    console.log(`   GOOGLE_PLACES_API_KEY: ${process.env.GOOGLE_PLACES_API_KEY ? '✅ Found' : '❌ Not found'}`);
    console.log(`   GOOGLE_MAPS_API_KEY: ${process.env.GOOGLE_MAPS_API_KEY ? '✅ Found' : '❌ Not found'}`);
    console.log(`   Using key: ${this.googlePlacesApiKey ? '✅ Available' : '❌ Not available'}`);
  }

  // Google Places API integration
  async searchGooglePlaces(query, location = null) {
    if (!this.googlePlacesApiKey) {
      console.warn('Google Places API key not configured');
      return null;
    }

    try {
      const params = {
        input: query,
        inputtype: 'textquery',
        fields: 'place_id,name,formatted_address,geometry,types,rating,user_ratings_total',
        key: this.googlePlacesApiKey
      };

      if (location) {
        params.location = `${location.lat},${location.lng}`;
        params.radius = 50000; // 50km radius
      }

      const response = await axios.get(
        'https://maps.googleapis.com/maps/api/place/findplacefromtext/json',
        { params }
      );

      if (response.data.status === 'OK' && response.data.candidates.length > 0) {
        const place = response.data.candidates[0];
        return {
          placeId: place.place_id,
          name: place.name,
          address: place.formatted_address,
          coordinates: {
            lat: place.geometry.location.lat,
            lng: place.geometry.location.lng
          },
          types: place.types,
          rating: place.rating,
          userRatingsTotal: place.user_ratings_total,
          confidence: 0.9
        };
      }
    } catch (error) {
      console.error('Google Places API error:', error);
    }

    return null;
  }

  // Get detailed place information
  async getGooglePlaceDetails(placeId) {
    if (!this.googlePlacesApiKey) {
      return null;
    }

    try {
      const response = await axios.get(
        'https://maps.googleapis.com/maps/api/place/details/json',
        {
          params: {
            place_id: placeId,
            fields: 'name,formatted_address,geometry,types,rating,user_ratings_total,website,formatted_phone_number,opening_hours,price_level',
            key: this.googlePlacesApiKey
          }
        }
      );

      if (response.data.status === 'OK') {
        const place = response.data.result;
        return {
          name: place.name,
          address: place.formatted_address,
          coordinates: {
            lat: place.geometry.location.lat,
            lng: place.geometry.location.lng
          },
          types: place.types,
          rating: place.rating,
          userRatingsTotal: place.user_ratings_total,
          website: place.website,
          phone: place.formatted_phone_number,
          openingHours: place.opening_hours,
          priceLevel: place.price_level
        };
      }
    } catch (error) {
      console.error('Google Places Details API error:', error);
    }

    return null;
  }

  // Booking.com API integration (if available)
  async searchBookingCom(query, location = null) {
    if (!this.bookingComApiKey) {
      console.warn('Booking.com API key not configured');
      return null;
    }

    try {
      const params = {
        q: query,
        limit: 5
      };

      if (location) {
        params.latitude = location.lat;
        params.longitude = location.lng;
      }

      const response = await axios.get(
        'https://distribution-xml.booking.com/2.0/json/hotels',
        {
          params,
          headers: {
            'Authorization': `Bearer ${this.bookingComApiKey}`
          }
        }
      );

      if (response.data.result) {
        return response.data.result.map(hotel => ({
          hotelId: hotel.hotel_id,
          name: hotel.name,
          address: hotel.address,
          coordinates: {
            lat: hotel.latitude,
            lng: hotel.longitude
          },
          rating: hotel.rating,
          reviewCount: hotel.review_count,
          price: hotel.price,
          confidence: 0.8
        }));
      }
    } catch (error) {
      console.error('Booking.com API error:', error);
    }

    return null;
  }

  // Cross-reference entity with external APIs
  async crossReferenceEntity(entityName, entityType, location = null) {
    const results = {
      googlePlaces: null,
      bookingCom: null,
      confidence: 0
    };

    try {
      // Search Google Places
      const googleResult = await this.searchGooglePlaces(entityName, location);
      if (googleResult) {
        results.googlePlaces = googleResult;
        results.confidence += 0.4;
      }

      // Search Booking.com for hotels
      if (entityType === 'hotel' || entityType === 'accommodation') {
        const bookingResult = await this.searchBookingCom(entityName, location);
        if (bookingResult && bookingResult.length > 0) {
          results.bookingCom = bookingResult[0];
          results.confidence += 0.3;
        }
      }

      // Calculate overall confidence
      results.confidence = Math.min(results.confidence, 1.0);

    } catch (error) {
      console.error('Cross-reference error:', error);
    }

    return results;
  }

  // Validate entity against external sources
  async validateEntity(entity) {
    const validation = {
      isValid: false,
      confidence: 0,
      externalMatches: [],
      suggestions: []
    };

    try {
      const crossRef = await this.crossReferenceEntity(
        entity.name, 
        entity.category, 
        entity.coordinates
      );

      if (crossRef.googlePlaces) {
        validation.externalMatches.push({
          source: 'google_places',
          match: crossRef.googlePlaces,
          confidence: crossRef.googlePlaces.confidence
        });
        validation.confidence += 0.5;
      }

      if (crossRef.bookingCom) {
        validation.externalMatches.push({
          source: 'booking_com',
          match: crossRef.bookingCom,
          confidence: crossRef.bookingCom.confidence
        });
        validation.confidence += 0.3;
      }

      validation.isValid = validation.confidence >= 0.6;

    } catch (error) {
      console.error('Entity validation error:', error);
    }

    return validation;
  }

  // Generate affiliate links
  generateAffiliateLinks(entity, externalData) {
    const links = {};

    if (externalData.googlePlaces) {
      links.googleMaps = `https://www.google.com/maps/place/?q=place_id:${externalData.googlePlaces.placeId}`;
    }

    if (externalData.bookingCom) {
      links.bookingCom = `https://www.booking.com/hotel/${externalData.bookingCom.hotelId}`;
    }

    // Add tracking parameters
    Object.keys(links).forEach(key => {
      links[key] += `?utm_source=reddit_travel&utm_medium=referral&entity=${entity.slug}`;
    });

    return links;
  }
}

export default new ExternalApisService();
