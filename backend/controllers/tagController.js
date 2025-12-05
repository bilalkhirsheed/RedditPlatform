import Entity from "../models/Entity.js";
import { TTL, getJson, setJson } from "../utils/cache.js";

export async function getTags(req, res) {
  try {
    const cacheKey = `tags:list`;
    const cached = await getJson(cacheKey);
    if (cached) return res.json({ tags: cached });

    const tags = await Entity.distinct("tags", { isActive: true });
    const cleaned = tags.filter(Boolean).sort();
    await setJson(cacheKey, cleaned, TTL.TAGS);
    return res.json({ tags: cleaned });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}


