import Entity from "../models/Entity.js";
import { TTL, getJson, setJson } from "../utils/cache.js";
import googlePlacesService from "../services/googlePlacesService.js";
import airlineImageService from "../services/airlineImageService.js";

/**
 * Get default image based on entity category/type
 */
function getDefaultImageByCategory(category, type, name) {
  // Airlines
  if (category === 'airline' || type === 'airline') {
    return airlineImageService.getDefaultAirlineImage();
  }
  
  // Destinations/Cities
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

/**
 * Get entity by slug with Google Places image
 */
export async function getEntityBySlug(req, res) {
  try {
    const { slug } = req.params;
    const cacheKey = `entity:${slug}`;
    const cached = await getJson(cacheKey);
    if (cached) {
      // If cached entity doesn't have image, try to fetch it
      if (!cached.image) {
        try {
          const image = await googlePlacesService.getEntityImage(
            cached.name,
            cached.coordinates,
            cached.externalIds?.googlePlaces,
            cached.category,
            cached
          );
          if (image) {
            cached.image = image;
            await setJson(cacheKey, cached, TTL.ENTITY);
          } else {
            // Always provide a default image
            cached.image = getDefaultImageByCategory(cached.category, cached.type, cached.name);
            await setJson(cacheKey, cached, TTL.ENTITY);
          }
        } catch (error) {
          // Always provide a default image even on error
          cached.image = getDefaultImageByCategory(cached.category, cached.type, cached.name);
          await setJson(cacheKey, cached, TTL.ENTITY);
        }
      }
      return res.json(cached);
    }

    const entity = await Entity.findOne({ slug, isActive: true }).lean();
    if (!entity) return res.status(404).json({ error: "Entity not found" });

    // Try to get image from Google Places or airline service
    if (!entity.image) {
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
          console.log(`[Entity Image] ✅ Fetched image for ${entity.name}`);
        } else {
          // Always provide a default image
          entity.image = getDefaultImageByCategory(entity.category, entity.type, entity.name);
          console.log(`[Entity Image] ⚠️ Using default image for ${entity.name}`);
        }
      } catch (error) {
        console.error(`[Entity Image] ❌ Error fetching image for ${entity.name}:`, error.message);
        // Always provide a default image even on error
        entity.image = getDefaultImageByCategory(entity.category, entity.type, entity.name);
      }
    }

    await setJson(cacheKey, entity, TTL.ENTITY);
    return res.json(entity);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

/**
 * List entities with filters (for Categories page)
 */
export async function listEntities(req, res) {
  try {
    const {
      category,
      type,
      tags,
      search,
      sentiment,
      scoreRange,
      page = 1,
      limit = 12,
      sort = 'redditScore'
    } = req.query;

    const filter = { isActive: true };
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Category filter (maps to entity.category field)
    if (category && category !== 'all') {
      filter.category = category;
    }

    // Type filter (maps to entity.type field)
    if (type && type !== 'all') {
      filter.type = type;
    }

    // Tags filter
    if (tags) {
      const tagArray = tags.split(",").map(t => t.trim()).filter(Boolean);
      if (tagArray.length > 0) {
        filter.tags = { $in: tagArray };
      }
    }

    // Search filter (name, city, country, geo) - Use prefix matching
    if (search) {
      const searchTrimmed = search.trim();
      if (searchTrimmed.length > 0) {
        // Escape special regex characters and use prefix match
        const searchEscaped = searchTrimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const searchPattern = `^${searchEscaped}`;
        
        console.log(`[ListEntities] Search filter: "${searchTrimmed}" (pattern: /${searchPattern}/i)`);
        
        filter.$or = [
          { name: { $regex: searchPattern, $options: 'i' } },
          { city: { $regex: searchPattern, $options: 'i' } },
          { country: { $regex: searchPattern, $options: 'i' } },
          { geo: { $regex: searchPattern, $options: 'i' } },
          { aliases: { $regex: searchPattern, $options: 'i' } }
        ];
      }
    }

    // Score range filter (updated for 0-100 scale)
    if (scoreRange) {
      const ranges = Array.isArray(scoreRange) ? scoreRange : [scoreRange];
      const scoreFilters = ranges.map(range => {
        if (range === "High") return { redditScore: { $gte: 90 } };
        if (range === "Medium") return { redditScore: { $gte: 70, $lt: 90 } };
        if (range === "Low") return { redditScore: { $lt: 50 } };
        return null;
      }).filter(Boolean);

      if (scoreFilters.length > 0) {
        filter.$or = filter.$or || [];
        filter.$or.push(...scoreFilters);
      }
    }

    // Sort options
    const sortMap = {
      redditScore: { redditScore: -1 },
      mentions: { mentionCount: -1 },
      recent: { updatedAt: -1 },
      name: { name: 1 }
    };
    const sortOption = sortMap[sort] || { redditScore: -1 };

    // Build cache key
    const cacheKey = `entities:list:${JSON.stringify(filter)}:${sort}:${pageNum}:${limitNum}`;
    
    // Allow cache bypass with ?refresh=true query parameter
    // Also bypass cache for airlines to ensure they always get airline images, not Google Places
    const refreshCache = req.query.refresh === 'true';
    const isAirlineCategory = category === 'airline';
    
    // For airlines, always bypass cache to ensure fresh airline images
    // For other categories, use cache if available
    const cached = (refreshCache || isAirlineCategory) ? null : await getJson(cacheKey);
    if (cached && !isAirlineCategory) {
      return res.json(cached);
    }

    // Get total count for pagination
    const total = await Entity.countDocuments(filter);

    // Fetch entities
    let entities = await Entity.find(filter)
      .select("name slug category type redditScore mentionCount uniqueUsers city country geo coordinates tags externalIds image updatedAt createdAt aliases")
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum)
      .lean();

    // If search was used, validate results actually match the prefix
    if (search && search.trim().length > 0) {
      const searchLower = search.trim().toLowerCase();
      const originalCount = entities.length;
      entities = entities.filter(entity => {
        const nameMatch = entity.name?.toLowerCase().startsWith(searchLower);
        const cityMatch = entity.city?.toLowerCase().startsWith(searchLower);
        const countryMatch = entity.country?.toLowerCase().startsWith(searchLower);
        const geoMatch = entity.geo?.toLowerCase().startsWith(searchLower);
        const aliasMatch = entity.aliases?.some(alias => alias?.toLowerCase().startsWith(searchLower));
        return nameMatch || cityMatch || countryMatch || geoMatch || aliasMatch;
      });
      
      if (entities.length !== originalCount) {
        console.log(`[ListEntities] Filtered ${originalCount - entities.length} invalid results that don't match prefix "${search.trim()}"`);
        console.log(`[ListEntities] Valid results (${entities.length}):`, entities.map(e => e.name));
      }
    }

    // Fetch images for entities that don't have them
    const entitiesWithImages = await Promise.all(
      entities.map(async (entity) => {
        // Check if this is an airline FIRST - airlines need special handling
        // Only treat as airline if category/type is explicitly 'airline' AND name doesn't contain non-airline keywords
        const lowerName = entity.name ? entity.name.toLowerCase() : '';
        const isNonAirlineEntity = lowerName.includes('hotel') || lowerName.includes('resort') || 
                                   lowerName.includes('hostel') || lowerName.includes('destination') ||
                                   lowerName.includes('cruise') || lowerName.includes('activity');
        const isAirline = (entity.category === 'airline' || entity.type === 'airline') && !isNonAirlineEntity;
        
        // For airlines: ALWAYS fetch airline images (never use Google Places)
        if (isAirline) {
          console.log(`[List Entities] 🛫 Processing airline: ${entity.name} (category: ${entity.category}, type: ${entity.type})`);
          // Always fetch airline image, even if entity.image exists
          // This ensures airlines never get Google Places images
          try {
            const airlineImage = await googlePlacesService.getEntityImage(
              entity.name,
              entity.coordinates,
              null, // Don't use Google Places ID for airlines - force airline image service
              entity.category,
              entity
            );
            if (airlineImage) {
              entity.image = airlineImage;
              console.log(`[Entity Image] ✅ Airline image for ${entity.name}:`, airlineImage.substring(0, 100));
            } else {
              // Fallback to default airline image
              entity.image = getDefaultImageByCategory(entity.category, entity.type, entity.name);
              console.log(`[Entity Image] ⚠️ Using default airline image for ${entity.name}`);
            }
          } catch (error) {
            console.error(`[Entity Image] ❌ Error fetching airline image for ${entity.name}:`, error.message);
            entity.image = getDefaultImageByCategory(entity.category, entity.type, entity.name);
          }
          return entity;
        }
        
        // For non-airlines: Validate existing image or fetch from Google Places
        // IMPORTANT: For hotels, always re-fetch to ensure we don't use cached airline images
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
          console.log(`[Entity Image] ⚠️ Detected airline image for non-airline entity ${entity.name}, forcing re-fetch`);
        }

        // For hotels or entities without images: Always fetch from Google Places
        try {
          console.log(`[Entity Image] 🔄 Fetching image for ${entity.name} (category: ${entity.category}, type: ${entity.type}, isHotel: ${isHotel})`);
          const image = await googlePlacesService.getEntityImage(
            entity.name,
            entity.coordinates,
            entity.externalIds?.googlePlaces,
            entity.category,
            entity
          );
          if (image) {
            entity.image = image;
            console.log(`[Entity Image] ✅ Fetched image for ${entity.name} (category: ${entity.category}, type: ${entity.type})`);
          } else {
            // Always provide a default image based on category
            entity.image = getDefaultImageByCategory(entity.category, entity.type, entity.name);
            console.log(`[Entity Image] ⚠️ Using default image for ${entity.name} (category: ${entity.category}, type: ${entity.type})`);
          }
        } catch (error) {
          console.error(`[Entity Image] ❌ Error fetching image for ${entity.name}:`, error.message);
          // Always provide a default image even on error
          entity.image = getDefaultImageByCategory(entity.category, entity.type, entity.name);
        }

        return entity;
      })
    );

    const result = {
      results: entitiesWithImages,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum)
      }
    };

    await setJson(cacheKey, result, TTL.RANKINGS); // Use rankings TTL for list cache
    return res.json(result);
  } catch (err) {
    console.error('Error listing entities:', err);
    return res.status(500).json({ error: err.message });
  }
}


