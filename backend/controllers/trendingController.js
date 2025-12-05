import Entity from "../models/Entity.js";
import { TTL, getJson, setJson } from "../utils/cache.js";

export async function getTrending(req, res) {
  try {
    // scope example: destination:lisbon
    const { scope } = req.query;
    const filter = { isActive: true };
    if (scope) {
      const [key, value] = scope.split(":");
      if (key === "destination" && value) {
        filter.city = new RegExp(`^${value}$`, "i");
      }
    }

    const cacheKey = `trending:${filter.city?String(filter.city):''}`;
    const cached = await getJson(cacheKey);
    if (cached) return res.json({ results: cached });

    const results = await Entity.find(filter)
      .select("name slug category redditScore mentionCount uniqueUsers city country geo")
      .sort({ redditScore: -1, mentionCount: -1 })
      .limit(20)
      .lean();
    await setJson(cacheKey, results, TTL.TRENDING);
    return res.json({ results });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}


