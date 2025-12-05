import Mention from "../models/Mention.js";
import Entity from "../models/Entity.js";
import { TTL, getJson, setJson } from "../utils/cache.js";

export async function getDigest(req, res) {
  try {
    const { user_id } = req.query;
    const cacheKey = `digest:${user_id||'anon'}`;
    const cached = await getJson(cacheKey);
    if (cached) return res.json(cached);
    // Minimal digest: latest mentions of top entities
    const topEntities = await Entity.find({ isActive: true }).sort({ redditScore: -1 }).limit(10).lean();
    const names = topEntities.map(e => e.name);
    const mentions = await Mention.find({ entities: { $in: names }, is_deleted: { $ne: true } })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    const payload = { userId: user_id || null, entities: topEntities, mentions };
    await setJson(cacheKey, payload, TTL.DIGEST);
    return res.json(payload);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}


