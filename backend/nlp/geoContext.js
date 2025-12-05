import axios from 'axios';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';

// Load environment variables from repository root (ensure running from /backend/nlp works)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

class GeoContextService {
  constructor() {
    this.googleMapsApiKey = process.env.GOOGLE_MAPS_API_KEY || process.env.GOOGLE_PLACES_API_KEY;
    this.nominatimBaseUrl = 'https://nominatim.openstreetmap.org';
    
    console.log('🔑 GeoContext API Key Status:');
    console.log(`   GOOGLE_MAPS_API_KEY: ${process.env.GOOGLE_MAPS_API_KEY ? '✅ Found' : '❌ Not found'}`);
    console.log(`   GOOGLE_PLACES_API_KEY: ${process.env.GOOGLE_PLACES_API_KEY ? '✅ Found' : '❌ Not found'}`);
    console.log(`   Using key: ${this.googleMapsApiKey ? '✅ Available' : '❌ Not available'}`);
  }

  // Extract location context from text
  extractLocationContext(text) {
    const locationPatterns = [
      // City, Country patterns
      /(?:in|at|near|around)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)(?:\s*,\s*([A-Z][a-z]+))?/gi,
      // "Located in" patterns
      /located\s+in\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/gi,
      // Address patterns
      /(\d+\s+[A-Z][a-z]+\s+(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd))/gi
    ];

    const locations = [];
    
    locationPatterns.forEach(pattern => {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        const location = {
          text: match[1],
          country: match[2] || null,
          confidence: 0.8
        };
        locations.push(location);
      }
    });

    return locations;
  }

  // Improved location extraction with better filtering
  extractLocationContextImproved(text) {
    // Common travel destinations and countries
    const travelDestinations = [
      'Mexico', 'Canada', 'USA', 'United States', 'France', 'Italy', 'Spain', 'Germany', 'Japan', 'Thailand',
      'Bangkok', 'Tokyo', 'Paris', 'London', 'Rome', 'Barcelona', 'Madrid', 'Berlin', 'Amsterdam', 'Vienna',
      'Prague', 'Budapest', 'Dubai', 'Singapore', 'Hong Kong', 'Sydney', 'Melbourne', 'Auckland', 'Toronto',
      'Vancouver', 'Montreal', 'New York', 'Los Angeles', 'San Francisco', 'Miami', 'Las Vegas', 'Chicago',
      'Boston', 'Seattle', 'Portland', 'Denver', 'Austin', 'New Orleans', 'Orlando', 'San Diego', 'Hawaii',
      'Maui', 'Oahu', 'Kauai', 'Alaska', 'Iceland', 'Norway', 'Sweden', 'Denmark', 'Finland', 'Switzerland',
      'Austria', 'Belgium', 'Netherlands', 'Portugal', 'Greece', 'Turkey', 'Egypt', 'Morocco', 'South Africa',
      'Brazil', 'Argentina', 'Chile', 'Peru', 'Colombia', 'Costa Rica', 'Panama', 'Cuba', 'Jamaica', 'Bahamas',
      'Sao Paulo', 'Rio de Janeiro', 'Brasilia', 'Salvador', 'Fortaleza', 'Belo Horizonte', 'Belem'
    ];

    const locations = [];
    const textLower = text.toLowerCase();

    // Extract known travel destinations
    travelDestinations.forEach(destination => {
      if (textLower.includes(destination.toLowerCase())) {
        locations.push({
          text: destination,
          country: this.getCountryFromDestination(destination),
          confidence: 0.9
        });
      }
    });

    // Extract location patterns with better filtering
    const locationPatterns = [
      // City, Country patterns
      /(?:in|at|near|around)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)(?:\s*,\s*([A-Z][a-z]+))?/gi,
      // "Located in" patterns
      /located\s+in\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/gi,
      // Address patterns
      /(\d+\s+[A-Z][a-z]+\s+(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd))/gi,
      // Simple city patterns
      /\b([A-Z][a-z]+)\b/g
    ];

    locationPatterns.forEach(pattern => {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        const location = {
          text: match[1],
          country: match[2] || null,
          confidence: 0.8
        };
        locations.push(location);
      }
    });

    // Remove duplicates and filter out poor matches
    const uniqueLocations = locations.filter((location, index, self) => 
      index === self.findIndex(l => l.text === location.text)
    ).filter(location => 
      location.text.length > 2 && 
      !location.text.includes('this') && 
      !location.text.includes('that') &&
      !location.text.includes('kids') &&
      !location.text.includes('November') &&
      !location.text.includes('and') &&
      !location.text.includes('the') &&
      !location.text.includes('for') &&
      !location.text.includes('with') &&
      !location.text.includes('from') &&
      !location.text.includes('to') &&
      !location.text.includes('in') &&
      !location.text.includes('at') &&
      !location.text.includes('on') &&
      !location.text.includes('by') &&
      !location.text.includes('of') &&
      !location.text.includes('is') &&
      !location.text.includes('are') &&
      !location.text.includes('was') &&
      !location.text.includes('were') &&
      !location.text.includes('be') &&
      !location.text.includes('been') &&
      !location.text.includes('have') &&
      !location.text.includes('has') &&
      !location.text.includes('had') &&
      !location.text.includes('do') &&
      !location.text.includes('does') &&
      !location.text.includes('did') &&
      !location.text.includes('will') &&
      !location.text.includes('would') &&
      !location.text.includes('could') &&
      !location.text.includes('should') &&
      !location.text.includes('can') &&
      !location.text.includes('may') &&
      !location.text.includes('might') &&
      !location.text.includes('must') &&
      !location.text.includes('shall') &&
      !location.text.includes('Jardins') && // Filter out this specific case
      !location.text.includes('com ela que est') &&
      !location.text.includes('Taiwan') &&
      !location.text.includes('Yamaha') &&
      !location.text.includes('Silent') &&
      !location.text.includes('Brass') &&
      !location.text.includes('System') &&
      !location.text.includes('Euphonium') &&
      !location.text.includes('el impacto') &&
      !location.text.includes('bebidas virales') &&
      !location.text.includes('No te va') &&
      !location.text.includes('tus respuestas')
    );

    return uniqueLocations;
  }

  // Get country from destination
  getCountryFromDestination(destination) {
    const countryMap = {
      'Mexico': 'Mexico',
      'Canada': 'Canada',
      'USA': 'United States',
      'United States': 'United States',
      'France': 'France',
      'Italy': 'Italy',
      'Spain': 'Spain',
      'Germany': 'Germany',
      'Japan': 'Japan',
      'Thailand': 'Thailand',
      'Bangkok': 'Thailand',
      'Tokyo': 'Japan',
      'Paris': 'France',
      'London': 'United Kingdom',
      'Rome': 'Italy',
      'Barcelona': 'Spain',
      'Madrid': 'Spain',
      'Berlin': 'Germany',
      'Amsterdam': 'Netherlands',
      'Vienna': 'Austria',
      'Prague': 'Czech Republic',
      'Budapest': 'Hungary',
      'Dubai': 'United Arab Emirates',
      'Singapore': 'Singapore',
      'Hong Kong': 'Hong Kong',
      'Sydney': 'Australia',
      'Melbourne': 'Australia',
      'Auckland': 'New Zealand',
      'Toronto': 'Canada',
      'Vancouver': 'Canada',
      'Montreal': 'Canada',
      'New York': 'United States',
      'Los Angeles': 'United States',
      'San Francisco': 'United States',
      'Miami': 'United States',
      'Las Vegas': 'United States',
      'Chicago': 'United States',
      'Boston': 'United States',
      'Seattle': 'United States',
      'Portland': 'United States',
      'Denver': 'United States',
      'Austin': 'United States',
      'New Orleans': 'United States',
      'Orlando': 'United States',
      'San Diego': 'United States',
      'Hawaii': 'United States',
      'Maui': 'United States',
      'Oahu': 'United States',
      'Kauai': 'United States',
      'Alaska': 'United States',
      'Iceland': 'Iceland',
      'Norway': 'Norway',
      'Sweden': 'Sweden',
      'Denmark': 'Denmark',
      'Finland': 'Finland',
      'Switzerland': 'Switzerland',
      'Austria': 'Austria',
      'Belgium': 'Belgium',
      'Netherlands': 'Netherlands',
      'Portugal': 'Portugal',
      'Greece': 'Greece',
      'Turkey': 'Turkey',
      'Egypt': 'Egypt',
      'Morocco': 'Morocco',
      'South Africa': 'South Africa',
      'Brazil': 'Brazil',
      'Argentina': 'Argentina',
      'Chile': 'Chile',
      'Peru': 'Peru',
      'Colombia': 'Colombia',
      'Costa Rica': 'Costa Rica',
      'Panama': 'Panama',
      'Cuba': 'Cuba',
      'Jamaica': 'Jamaica',
      'Bahamas': 'Bahamas',
      // Brazilian cities
      'Sao Paulo': 'Brazil',
      'Rio de Janeiro': 'Brazil',
      'Brasilia': 'Brazil',
      'Salvador': 'Brazil',
      'Fortaleza': 'Brazil',
      'Belo Horizonte': 'Brazil',
      'Belem': 'Brazil'
    };

    return countryMap[destination] || null;
  }

  // Geocode location using Google Places API
  async geocodeLocation(locationText) {
    console.log(`🗺️ Attempting to geocode: "${locationText}"`);
    console.log(`🔑 API Key available: ${this.googleMapsApiKey ? 'Yes' : 'No'}`);
    
    if (!this.googleMapsApiKey) {
      console.warn('❌ Google Maps API key not configured');
      return null;
    }

    try {
      console.log(`🌐 Making request to Google Geocoding API...`);
      const response = await axios.get('https://maps.googleapis.com/maps/api/geocode/json', {
        params: {
          address: locationText,
          key: this.googleMapsApiKey
        }
      });

      console.log(`📊 API Response Status: ${response.data.status}`);
      
      if (response.data.status === 'OK' && response.data.results.length > 0) {
        const result = response.data.results[0];
        console.log(`✅ Geocoding successful: ${result.formatted_address}`);
        return {
          formattedAddress: result.formatted_address,
          coordinates: {
            lat: result.geometry.location.lat,
            lng: result.geometry.location.lng
          },
          country: this.extractCountryFromAddressComponents(result.address_components),
          city: this.extractCityFromAddressComponents(result.address_components),
          confidence: result.geometry.location_type === 'ROOFTOP' ? 0.95 : 0.8
        };
      } else {
        console.log(`❌ Geocoding failed: ${response.data.status} - ${response.data.error_message || 'No results'}`);
      }
    } catch (error) {
      console.error('❌ Geocoding error:', error.message);
    }

    return null;
  }

  // Fallback geocoding using Nominatim (OpenStreetMap)
  async geocodeLocationNominatim(locationText) {
    try {
      const response = await axios.get(`${this.nominatimBaseUrl}/search`, {
        params: {
          q: locationText,
          format: 'json',
          limit: 1,
          addressdetails: 1
        }
      });

      if (response.data.length > 0) {
        const result = response.data[0];
        return {
          formattedAddress: result.display_name,
          coordinates: {
            lat: parseFloat(result.lat),
            lng: parseFloat(result.lon)
          },
          country: result.address?.country,
          city: result.address?.city || result.address?.town || result.address?.village,
          confidence: 0.7
        };
      }
    } catch (error) {
      console.error('Nominatim geocoding error:', error);
    }

    return null;
  }

  // Extract country from Google Places address components
  extractCountryFromAddressComponents(components) {
    const countryComponent = components.find(comp => 
      comp.types.includes('country')
    );
    return countryComponent ? countryComponent.long_name : null;
  }

  // Extract city from Google Places address components
  extractCityFromAddressComponents(components) {
    const cityComponent = components.find(comp => 
      comp.types.includes('locality') || 
      comp.types.includes('administrative_area_level_1')
    );
    return cityComponent ? cityComponent.long_name : null;
  }

  // Determine if entity is travel-related based on context
  isTravelRelated(entityName, context) {
    const travelKeywords = [
      'hotel', 'resort', 'hostel', 'airbnb', 'booking', 'accommodation',
      'airline', 'flight', 'airport', 'aircraft',
      'cruise', 'ship', 'port', 'harbor',
      'restaurant', 'cafe', 'bar', 'pub', 'dining',
      'attraction', 'museum', 'park', 'beach', 'mountain',
      'city', 'town', 'village', 'island', 'country'
    ];

    // Known travel destinations
    const travelDestinations = [
      'Mexico', 'Canada', 'USA', 'United States', 'France', 'Italy', 'Spain', 'Germany', 'Japan', 'Thailand',
      'Bangkok', 'Tokyo', 'Paris', 'London', 'Rome', 'Barcelona', 'Madrid', 'Berlin', 'Amsterdam', 'Vienna',
      'Prague', 'Budapest', 'Dubai', 'Singapore', 'Hong Kong', 'Sydney', 'Melbourne', 'Auckland', 'Toronto',
      'Vancouver', 'Montreal', 'New York', 'Los Angeles', 'San Francisco', 'Miami', 'Las Vegas', 'Chicago',
      'Boston', 'Seattle', 'Portland', 'Denver', 'Austin', 'New Orleans', 'Orlando', 'San Diego', 'Hawaii',
      'Maui', 'Oahu', 'Kauai', 'Alaska', 'Iceland', 'Norway', 'Sweden', 'Denmark', 'Finland', 'Switzerland',
      'Austria', 'Belgium', 'Netherlands', 'Portugal', 'Greece', 'Turkey', 'Egypt', 'Morocco', 'South Africa',
      'Brazil', 'Argentina', 'Chile', 'Peru', 'Colombia', 'Costa Rica', 'Panama', 'Cuba', 'Jamaica', 'Bahamas',
      'Sao Paulo', 'Rio de Janeiro', 'Brasilia', 'Salvador', 'Fortaleza', 'Belo Horizonte', 'Belem',
      'Traverse City', 'Detroit', 'Buffalo', 'Cleveland', 'Pittsburgh', 'Philadelphia', 'Baltimore', 'Washington',
      'Richmond', 'Norfolk', 'Charlotte', 'Atlanta', 'Nashville', 'Memphis', 'New Orleans', 'Houston', 'Dallas',
      'San Antonio', 'Austin', 'Phoenix', 'Tucson', 'Las Vegas', 'Salt Lake City', 'Denver', 'Albuquerque'
    ];

    const contextText = (context || '').toLowerCase();
    const entityText = entityName.toLowerCase();

    // Check if entity is a known travel destination
    const isKnownDestination = travelDestinations.some(destination => 
      destination.toLowerCase() === entityText
    );

    // Check if entity name contains travel keywords
    const hasTravelKeyword = travelKeywords.some(keyword => 
      entityText.includes(keyword)
    );

    // Check if context mentions travel-related terms
    const travelContextKeywords = [
      'travel', 'trip', 'vacation', 'holiday', 'visit', 'stay',
      'book', 'reserve', 'recommend', 'review', 'experience',
      'hotel', 'restaurant', 'attraction', 'museum', 'park'
    ];
    
    const hasTravelContext = travelContextKeywords.some(keyword =>
      contextText.includes(keyword)
    );

    return isKnownDestination || hasTravelKeyword || hasTravelContext;
  }

  // Categorize entity based on name and context
  categorizeEntity(entityName, context) {
    const name = entityName.toLowerCase();
    const contextText = (context || '').toLowerCase();

    // Known destinations
    const destinations = [
      'mexico', 'canada', 'usa', 'france', 'italy', 'spain', 'germany', 'japan', 'thailand',
      'bangkok', 'tokyo', 'paris', 'london', 'rome', 'barcelona', 'madrid', 'berlin', 'amsterdam',
      'vienna', 'prague', 'budapest', 'dubai', 'singapore', 'sydney', 'melbourne', 'toronto',
      'vancouver', 'montreal', 'new york', 'los angeles', 'san francisco', 'miami', 'chicago',
      'boston', 'seattle', 'portland', 'denver', 'austin', 'orlando', 'san diego', 'hawaii',
      'traverse city', 'detroit', 'buffalo', 'cleveland', 'pittsburgh', 'philadelphia',
      // Add Brazilian cities
      'sao paulo', 'rio de janeiro', 'brasilia', 'salvador', 'fortaleza', 'belo horizonte',
      'manaus', 'curitiba', 'recife', 'porto alegre', 'belem', 'goiania', 'guarulhos',
      'campinas', 'sao luiz', 'sao goncalo', 'maceio', 'duque de caxias', 'natal',
      'teresina', 'campo grande', 'nova iguacu', 'sao bernardo do campo', 'joao pessoa',
      'santo andre', 'osasco', 'jaboatao dos guararapes', 'sao jose dos campos', 'ribeirao preto',
      'uberlandia', 'sorocaba', 'contagem', 'aracaju', 'feira de santana', 'cuiaba',
      'joinville', 'apucarana', 'londrina', 'juiz de fora', 'anapolis', 'porto velho',
      'serra', 'niteroi', 'caxias do sul', 'campos dos goytacazes', 'vila velha',
      'florianopolis', 'macapa', 'sao joao de meriti', 'santos', 'maua', 'diadema',
      'carapicuiba', 'olinda', 'caruaru', 'mogi das cruzes', 'campina grande',
      'sao vicente', 'jundiai', 'piracicaba', 'canoas', 'franca', 'vitoria',
      'ponta grossa', 'blumenau', 'petrolina', 'uberaba', 'paulista', 'limeira',
      'cascavel', 'suzano', 'taubate', 'santa maria', 'gravatai', 'franco da rocha',
      'taboao da serra', 'sao jose de ribamar', 'marilia', 'sao caetano do sul',
      'sao jose dos pinhais', 'mogi guacu', 'barueri', 'cotia', 'santa luzia',
      'criciuma', 'rio branco', 'maracana', 'presidente prudente', 'dourados',
      'chapeco', 'itaquaquecetuba', 'colombo', 'sao jose', 'suzano', 'santa barbara d oeste',
      'guaruja', 'paranagua', 'varzea grande', 'novo hamburgo', 'cachoeiro de itapemirim',
      'camacari', 'itapecerica da serra', 'sao leopoldo', 'maringa', 'praia grande',
      'sao carlos', 'sumare', 'sao jose do rio preto', 'magalhaes de almeida',
      'sao bernardo do campo', 'sao vicente', 'santos', 'sao caetano do sul',
      'sao jose dos campos', 'sao carlos', 'sao jose do rio preto', 'sao leopoldo',
      'sao jose', 'sao goncalo', 'sao luiz', 'sao jose de ribamar', 'sao jose dos pinhais',
      'sao caetano do sul', 'sao bernardo do campo', 'sao vicente', 'santos',
      'sao jose dos campos', 'sao carlos', 'sao jose do rio preto', 'sao leopoldo',
      'sao jose', 'sao goncalo', 'sao luiz', 'sao jose de ribamar', 'sao jose dos pinhais'
    ];

    // Check if it's a known destination
    if (destinations.includes(name)) {
      return 'destination';
    }

    // Hotel/Accommodation patterns
    if (name.includes('hotel') || name.includes('resort') || 
        name.includes('hostel') || name.includes('inn') ||
        contextText.includes('stay') || contextText.includes('accommodation')) {
      return 'hotel';
    }

    // Airline patterns
    if (name.includes('airlines') || name.includes('air') ||
        contextText.includes('flight') || contextText.includes('airline')) {
      return 'airline';
    }

    // Cruise patterns
    if (name.includes('cruise') || name.includes('ship') ||
        contextText.includes('cruise') || contextText.includes('ship')) {
      return 'cruise';
    }

    // Activity patterns
    if (name.includes('tour') || name.includes('activity') ||
        contextText.includes('activity') || contextText.includes('tour')) {
      return 'activity';
    }

    // Default to destination for city names
    if (name.includes('city') || name.includes('town') || name.includes('village')) {
      return 'destination';
    }

    return 'destination'; // Default to destination for travel entities
  }
}

export default new GeoContextService();
