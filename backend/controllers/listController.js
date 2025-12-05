import Entity from "../models/Entity.js";
import { TTL, getJson, setJson } from "../utils/cache.js";
import googlePlacesService from "../services/googlePlacesService.js";

/**
 * Get default image based on entity category/type
 */
function getDefaultImageByCategory(category, type, name) {
  // Airlines
  if (category === 'airline' || type === 'airline' || (name && /airline|airways|air\s/i.test(name))) {
    return 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=800&h=600&fit=crop&auto=format';
  }
  
  // Destinations
  if (category === 'destination' || type === 'destination') {
    return 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&h=600&fit=crop&auto=format';
  }
  
  // Hotels
  if (category === 'hotel' || type === 'hotel') {
    return 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&h=600&fit=crop&auto=format';
  }
  
  // Activities
  if (category === 'activity' || type === 'activity') {
    return 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop&auto=format';
  }
  
  // Cruises
  if (category === 'cruise' || type === 'cruise') {
    return 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&h=600&fit=crop&auto=format';
  }
  
  // Default travel image
  return 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&h=600&fit=crop&auto=format';
}

// Helper function to fetch images for entities
async function enrichEntitiesWithImages(entities) {
  return Promise.all(
    entities.map(async (entity) => {
      // Check if this is an airline
      // Only treat as airline if category/type is explicitly 'airline' AND name doesn't contain non-airline keywords
      const lowerName = entity.name ? entity.name.toLowerCase() : '';
      const isNonAirlineEntity = lowerName.includes('hotel') || lowerName.includes('resort') || 
                                 lowerName.includes('hostel') || lowerName.includes('destination') ||
                                 lowerName.includes('cruise') || lowerName.includes('activity');
      const isAirline = (entity.category === 'airline' || entity.type === 'airline') && !isNonAirlineEntity;
      
      // For airlines: ALWAYS fetch airline images
      if (isAirline) {
        try {
          const airlineImage = await googlePlacesService.getEntityImage(
            entity.name,
            entity.coordinates,
            null, // Don't use Google Places ID for airlines
            entity.category,
            entity
          );
          if (airlineImage) {
            entity.image = airlineImage;
          } else {
            entity.image = getDefaultImageByCategory(entity.category, entity.type, entity.name);
          }
        } catch (error) {
          console.error(`[List Controller] Error fetching airline image for ${entity.name}:`, error.message);
          entity.image = getDefaultImageByCategory(entity.category, entity.type, entity.name);
        }
        return entity;
      }
      
      // For non-airlines: Validate existing image or fetch from Google Places
      // IMPORTANT: For hotels, always re-fetch to ensure we don't use cached airline images
      // Note: lowerName is already declared above (line 44)
      const isHotel = entity.category === 'hotel' || entity.type === 'hotel' || lowerName.includes('hotel');
      
      // Check if existing image might be an airline image (wrong type)
      const existingImageIsAirline = entity.image && (
        entity.image.includes('unsplash.com/photo-1436491865332') || // Default airline image
        entity.image.includes('airline') || 
        entity.image.includes('aircraft') ||
        entity.image.includes('livery')
      );
      
      const shouldRefetchImage = isHotel || !entity.image || existingImageIsAirline;
      
      if (entity.image && !shouldRefetchImage) {
        // Entity has image and it's not a hotel, and image doesn't look like airline image
        return entity;
      }
      
      if (existingImageIsAirline) {
        console.log(`[List Controller] ⚠️ Detected airline image for non-airline entity ${entity.name}, forcing re-fetch`);
      }

      // For hotels or entities without images: Always fetch from Google Places
      console.log(`[List Controller] 🔄 Fetching image for ${entity.name} (category: ${entity.category}, type: ${entity.type}, isHotel: ${isHotel})`);
      // Try to get image from Google Places
      try {
        const image = await googlePlacesService.getEntityImage(
          entity.name,
          entity.coordinates,
          entity.externalIds?.googlePlaces,
          entity.category,
          entity
        );
        if (image) {
          entity.image = image;
        } else {
          entity.image = getDefaultImageByCategory(entity.category, entity.type, entity.name);
        }
      } catch (error) {
        console.error(`[List Controller] Error fetching image for ${entity.name}:`, error.message);
        entity.image = getDefaultImageByCategory(entity.category, entity.type, entity.name);
      }

      return entity;
    })
  );
}

export async function getLists(req, res) {
  try {
    const cacheKey = `lists:all`;
    const refreshCache = req.query.refresh === 'true';
    const cached = refreshCache ? null : await getJson(cacheKey);
    if (cached) return res.json(cached);

    // Build four lists
    const [top, trending, emerging, hiddenGems] = await Promise.all([
      Entity.find({ isActive: true })
        .select("name slug category type redditScore mentionCount uniqueUsers city country geo coordinates tags externalIds image updatedAt createdAt aliases")
        .sort({ redditScore: -1 })
        .limit(20)
        .lean(),
      Entity.find({ isActive: true })
        .select("name slug category type redditScore mentionCount uniqueUsers city country geo coordinates tags externalIds image updatedAt createdAt aliases")
        .sort({ mentionCount: -1, redditScore: -1 })
        .limit(20)
        .lean(),
      Entity.find({ isActive: true, mentionCount: { $gte: 10, $lte: 30 } })
        .select("name slug category type redditScore mentionCount uniqueUsers city country geo coordinates tags externalIds image updatedAt createdAt aliases")
        .sort({ updatedAt: -1 })
        .limit(20)
        .lean(),
      Entity.find({ isActive: true, redditScore: { $gt: 0 }, mentionCount: { $gte: 10, $lte: 20 } })
        .select("name slug category type redditScore mentionCount uniqueUsers city country geo coordinates tags externalIds image updatedAt createdAt aliases")
        .sort({ redditScore: -1 })
        .limit(20)
        .lean()
    ]);

    // Enrich all lists with images
    const [topWithImages, trendingWithImages, emergingWithImages, hiddenGemsWithImages] = await Promise.all([
      enrichEntitiesWithImages(top),
      enrichEntitiesWithImages(trending),
      enrichEntitiesWithImages(emerging),
      enrichEntitiesWithImages(hiddenGems)
    ]);

    const payload = {
      top: topWithImages,
      trending: trendingWithImages,
      emerging: emergingWithImages,
      hiddenGems: hiddenGemsWithImages
    };
    
    await setJson(cacheKey, payload, TTL.LISTS);
    return res.json(payload);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}


