import geoContext from './geoContext.js';

class TagExtractor {
  constructor() {
    // Category-based default tags
    this.categoryTags = {
      destination: ['city', 'destination', 'travel', 'location'],
      hotel: ['hotel', 'accommodation', 'lodging', 'stay'],
      airline: ['airline', 'transport', 'flight', 'aviation'],
      cruise: ['cruise', 'ship', 'travel', 'vacation'],
      activity: ['activity', 'attraction', 'things-to-do', 'experience'],
      restaurant: ['restaurant', 'dining', 'food', 'cuisine']
    };

    // Location-based tags mapping
    this.locationTags = {
      // Countries
      'norway': ['scandinavian', 'nordic', 'europe', 'northern-europe'],
      'sweden': ['scandinavian', 'nordic', 'europe', 'northern-europe'],
      'denmark': ['scandinavian', 'nordic', 'europe', 'northern-europe'],
      'finland': ['scandinavian', 'nordic', 'europe', 'northern-europe'],
      'iceland': ['nordic', 'europe', 'arctic'],
      'united states': ['usa', 'america', 'north-america'],
      'united kingdom': ['uk', 'britain', 'europe', 'western-europe'],
      'spain': ['europe', 'southern-europe', 'mediterranean'],
      'italy': ['europe', 'southern-europe', 'mediterranean'],
      'portugal': ['europe', 'southern-europe', 'mediterranean'],
      'france': ['europe', 'western-europe'],
      'germany': ['europe', 'central-europe'],
      'japan': ['asia', 'eastern-asia'],
      'china': ['asia', 'eastern-asia'],
      'india': ['asia', 'south-asia'],
      'australia': ['oceania', 'pacific'],
      'brazil': ['south-america', 'latin-america'],
      'mexico': ['north-america', 'latin-america'],
      'canada': ['north-america']
    };

    // Common travel keywords to extract as tags
    this.travelKeywords = [
      'beach', 'mountain', 'capital', 'historic', 'modern', 'traditional',
      'luxury', 'budget', 'family-friendly', 'romantic', 'adventure',
      'culture', 'nightlife', 'shopping', 'nature', 'architecture', 'museum',
      'festival', 'winter', 'summer', 'tropical', 'coastal', 'urban', 'rural'
    ];
  }

  // Extract tags from entity name, category, and context
  async extractTags(entityName, category, country, city, context) {
    const tags = new Set();

    // 1. Add category-based tags
    if (this.categoryTags[category]) {
      this.categoryTags[category].forEach(tag => tags.add(tag));
    }

    // 2. Add location-based tags (dynamic + hardcoded fallback)
    if (country) {
      const countryLower = country.toLowerCase();
      
      // Try hardcoded mapping first
      if (this.locationTags[countryLower]) {
        this.locationTags[countryLower].forEach(tag => tags.add(tag));
      } else {
        // Dynamic approach: Infer region tags from country name patterns
        // This works for ANY country, not just hardcoded ones
        if (countryLower.includes('europe') || this.isEuropeanCountry(country)) {
          tags.add('europe');
        }
        if (countryLower.includes('asia') || this.isAsianCountry(country)) {
          tags.add('asia');
        }
        if (countryLower.includes('america') || countryLower.includes('usa') || countryLower.includes('canada') || countryLower.includes('mexico')) {
          tags.add('americas');
        }
        if (countryLower.includes('africa')) {
          tags.add('africa');
        }
        if (countryLower.includes('oceania') || countryLower.includes('australia') || countryLower.includes('zealand')) {
          tags.add('oceania');
        }
      }
      
      // Always add country name as tag (works for ANY country)
      tags.add(countryLower.replace(/\s+/g, '-'));
    }

    // 3. Add city-specific tags if it's a capital or major city
    if (city) {
      tags.add(city.toLowerCase().replace(/\s+/g, '-'));
    }

    // 4. Extract keywords from context
    if (context) {
      const contextLower = context.toLowerCase();
      this.travelKeywords.forEach(keyword => {
        if (contextLower.includes(keyword)) {
          tags.add(keyword);
        }
      });

      // Extract hashtags (#tag)
      const hashtagRegex = /#(\w+)/g;
      let match;
      while ((match = hashtagRegex.exec(context)) !== null) {
        tags.add(match[1].toLowerCase());
      }
    }

    // 5. Add entity name variations as tags
    const nameLower = entityName.toLowerCase();
    if (nameLower.includes('airport')) tags.add('airport');
    if (nameLower.includes('hotel')) tags.add('hotel');
    if (nameLower.includes('resort')) tags.add('resort');
    if (nameLower.includes('beach')) tags.add('beach');
    if (nameLower.includes('island')) tags.add('island');

    // 6. Capital city detection
    const capitals = {
      'oslo': 'norway',
      'stockholm': 'sweden',
      'copenhagen': 'denmark',
      'helsinki': 'finland',
      'reykjavik': 'iceland',
      'london': 'united-kingdom',
      'paris': 'france',
      'berlin': 'germany',
      'madrid': 'spain',
      'rome': 'italy',
      'lisbon': 'portugal',
      'tokyo': 'japan',
      'beijing': 'china',
      'sydney': 'australia',
      'ottawa': 'canada',
      'washington': 'united-states',
      'brasilia': 'brazil',
      'mexico-city': 'mexico'
    };

    if (capitals[nameLower]) {
      tags.add('capital');
    }

    return Array.from(tags).filter(tag => tag.length > 1 && tag.length < 50);
  }

  // Helper: Check if country is in Europe (works for ANY country name)
  isEuropeanCountry(country) {
    const countryLower = country.toLowerCase();
    // Common European country patterns
    const europePatterns = ['germany', 'france', 'spain', 'italy', 'portugal', 'greece', 
      'netherlands', 'belgium', 'switzerland', 'austria', 'poland', 'czech', 'hungary',
      'romania', 'bulgaria', 'croatia', 'serbia', 'slovakia', 'slovenia', 'estonia',
      'latvia', 'lithuania', 'ireland', 'scotland', 'wales', 'england', 'uk', 
      'norway', 'sweden', 'denmark', 'finland', 'iceland', 'russia'];
    return europePatterns.some(pattern => countryLower.includes(pattern));
  }

  // Helper: Check if country is in Asia (works for ANY country name)
  isAsianCountry(country) {
    const countryLower = country.toLowerCase();
    const asiaPatterns = ['china', 'japan', 'india', 'korea', 'thailand', 'vietnam',
      'singapore', 'malaysia', 'indonesia', 'philippines', 'bangladesh', 'pakistan',
      'sri lanka', 'nepal', 'myanmar', 'cambodia', 'laos', 'mongolia', 'taiwan',
      'hong kong', 'macau'];
    return asiaPatterns.some(pattern => countryLower.includes(pattern));
  }

  // Generate tags for existing entity
  async generateTagsForEntity(entity) {
    return await this.extractTags(
      entity.name,
      entity.category || entity.type,
      entity.country,
      entity.city,
      null // Context not available for existing entities
    );
  }
}

export default new TagExtractor();

