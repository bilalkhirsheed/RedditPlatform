import Entity from "../models/Entity.js";
import { TTL, getJson, setJson } from "../utils/cache.js";

export async function getRankings(req, res) {
  try {
    const { category, destination, tags, sort } = req.query;

    const filter = { isActive: true };
    
    // Category filter
    if (category) {
      filter.category = category;
    }
    
    // Destination filter - search in city, country, or geo fields
    if (destination && destination !== 'destination') { // Ignore literal "destination" value
      filter.$or = [
        { city: new RegExp(destination, "i") },
        { country: new RegExp(destination, "i") },
        { geo: new RegExp(destination, "i") },
        { name: new RegExp(destination, "i") }
      ];
    }
    
    // Tags filter - match if entity has ANY of the provided tags (not all)
    if (tags) {
      const tagArray = tags.split(",").map(t => t.trim()).filter(Boolean);
      if (tagArray.length > 0) {
        filter.tags = { $in: tagArray };
      }
    }

    const sortMap = {
      score: { redditScore: -1 },
      mentions: { mentionCount: -1 },
      recent: { updatedAt: -1 }
    };
    const sortOption = sortMap[sort] || { redditScore: -1 };

    const cacheKey = `rankings:${category||''}:${destination||''}:${(tags||'').split(',').map(t=>t.trim()).sort().join('|')}:${sort||'score'}`;
    const cached = await getJson(cacheKey);
    if (cached) return res.json({ results: cached });

    const results = await Entity.find(filter)
      .select("name slug category redditScore mentionCount uniqueUsers city country geo coordinates tags updatedAt")
      .sort(sortOption)
      .limit(100)
      .lean();

    await setJson(cacheKey, results, TTL.RANKINGS);
    return res.json({ results });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}


