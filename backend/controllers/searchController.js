import Entity from "../models/Entity.js";
import { TTL, getJson, setJson } from "../utils/cache.js";
import searchService from "../services/searchService.js";

// Fallback search using MongoDB (if Typesense unavailable)
async function fallbackSearch(query, tags = null) {
  const normalized = query.trim().toLowerCase();
  const regex = new RegExp(normalized, "i");

  const filter = {
    isActive: true,
    $or: [
      { name: regex },
      { slug: regex },
      { city: regex },
      { country: regex },
      { tags: regex }
    ]
  };

  // Add tag filter if provided
  if (tags && tags.length > 0) {
    filter.tags = { $in: tags };
  }

  const results = await Entity.find(filter)
    .select("name slug category redditScore city country geo tags mentionCount uniqueUsers")
    .sort({ redditScore: -1 })
    .limit(50)
    .lean();

  return results;
}

export async function search(req, res) {
  try {
    const { q, tags, page = 1, per_page = 20 } = req.query;
    
    if (!q || q.trim().length === 0) return res.json({ results: [] });

    const normalized = q.trim().toLowerCase();
    const cacheKey = `search:${normalized}:${tags || ''}:${page}:${per_page}`;
    const cached = await getJson(cacheKey);
    if (cached) return res.json({ results: cached.results, found: cached.found });

    let searchResults;

    try {
      // Try Typesense search first
      const tagArray = tags ? tags.split(',').map(t => t.trim()).filter(Boolean) : [];
      
      if (tagArray.length > 0) {
        searchResults = await searchService.searchWithTags(q, tagArray, {
          page: parseInt(page),
          perPage: parseInt(per_page),
        });
      } else {
        searchResults = await searchService.search(q, {
          page: parseInt(page),
          perPage: parseInt(per_page),
          facetBy: 'tags,category,country',
        });
      }

      // Cache results
      await setJson(cacheKey, {
        results: searchResults.results,
        found: searchResults.found
      }, TTL.SEARCH);

      return res.json({
        results: searchResults.results,
        found: searchResults.found,
        page: searchResults.page,
        search_time_ms: searchResults.search_time_ms,
        facets: searchResults.facets
      });

    } catch (error) {
      // Fallback to MongoDB if Typesense fails
      console.warn('⚠️ Typesense unavailable, falling back to MongoDB search');
      
      const tagArray = tags ? tags.split(',').map(t => t.trim()).filter(Boolean) : null;
      const results = await fallbackSearch(q, tagArray);

      // Cache fallback results
      await setJson(cacheKey, {
        results: results,
        found: results.length
      }, TTL.SEARCH);

      return res.json({
        results: results,
        found: results.length,
        page: parseInt(page),
        fallback: true // Indicate this is a fallback search
      });
    }
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

// Autocomplete endpoint
export async function autocomplete(req, res) {
  try {
    const { q, limit = 10, refresh } = req.query;
    
    if (!q || q.trim().length === 0) return res.json({ suggestions: [] });

    const queryTrimmed = q.trim();
    
    // Always bypass cache for now to ensure fresh results
    // TODO: Re-enable cache once we confirm it's working correctly
    // const cacheKey = `autocomplete:${queryTrimmed.toLowerCase()}:${limit}`;
    // if (refresh !== 'true' && queryTrimmed.length >= 2) {
    //   const cached = await getJson(cacheKey);
    //   if (cached) {
    //     console.log(`[Autocomplete] Returning cached results for: "${queryTrimmed}"`);
    //     return res.json({ suggestions: cached });
    //   }
    // }
    
    console.log(`[Autocomplete] Processing query: "${queryTrimmed}" (length: ${queryTrimmed.length})`);

    try {
      // Try Typesense autocomplete
      const suggestions = await searchService.autocomplete(q, parseInt(limit));
      
      // Cache results
      await setJson(cacheKey, suggestions, TTL.SEARCH);

      return res.json({ suggestions });
    } catch (error) {
      // Fallback to MongoDB
      console.warn('⚠️ Typesense autocomplete unavailable, falling back to MongoDB');
      
      // Use prefix match (starts with) instead of contains match
      // Escape special regex characters
      const queryLower = queryTrimmed.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      
      console.log(`[Autocomplete] MongoDB fallback search for: "${queryTrimmed}"`);
      console.log(`[Autocomplete] Escaped query: "${queryLower}"`);
      console.log(`[Autocomplete] Regex pattern: /^${queryLower}/i`);
      
      // Use $regex with case-insensitive flag for proper prefix matching
      // IMPORTANT: Each field must match the prefix exactly
      const searchPattern = `^${queryLower}`;
      const results = await Entity.find({
        isActive: true,
        $or: [
          { name: { $regex: searchPattern, $options: 'i' } },
          { city: { $regex: searchPattern, $options: 'i' } },
          { country: { $regex: searchPattern, $options: 'i' } },
          { aliases: { $regex: searchPattern, $options: 'i' } }
        ]
      })
        .select("name slug category city country")
        .sort({ redditScore: -1 })
        .limit(parseInt(limit))
        .lean();
      
      console.log(`[Autocomplete] Found ${results.length} results:`);
      results.forEach((r, i) => {
        console.log(`  ${i + 1}. ${r.name} (category: ${r.category}, city: ${r.city}, country: ${r.country})`);
      });
      
      // Verify results actually match the query
      const invalidResults = results.filter(r => {
        const nameMatch = r.name?.toLowerCase().startsWith(queryLower);
        const cityMatch = r.city?.toLowerCase().startsWith(queryLower);
        const countryMatch = r.country?.toLowerCase().startsWith(queryLower);
        const aliasMatch = r.aliases?.some(alias => alias?.toLowerCase().startsWith(queryLower));
        return !nameMatch && !cityMatch && !countryMatch && !aliasMatch;
      });
      
      if (invalidResults.length > 0) {
        console.error(`[Autocomplete] WARNING: Found ${invalidResults.length} invalid results that don't match prefix:`, invalidResults.map(r => r.name));
      }

      // Filter out any results that don't actually match the prefix
      const validResults = results.filter(entity => {
        const nameMatch = entity.name?.toLowerCase().startsWith(queryLower);
        const cityMatch = entity.city?.toLowerCase().startsWith(queryLower);
        const countryMatch = entity.country?.toLowerCase().startsWith(queryLower);
        const aliasMatch = entity.aliases?.some(alias => alias?.toLowerCase().startsWith(queryLower));
        return nameMatch || cityMatch || countryMatch || aliasMatch;
      });

      const suggestions = validResults.map(entity => ({
        name: entity.name,
        slug: entity.slug,
        category: entity.category,
        city: entity.city,
        country: entity.country,
      }));

      console.log(`[Autocomplete] Returning ${suggestions.length} valid suggestions`);
      
      // Don't cache for now to avoid stale data
      // await setJson(cacheKey, suggestions, TTL.SEARCH);
      return res.json({ suggestions, fallback: true });
    }
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}


