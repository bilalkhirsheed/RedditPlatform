import Review from "../models/Review.js";
import { TTL, getJson, setJson } from "../utils/cache.js";

export async function getEntityReviews(req, res) {
  try {
    const { slug } = req.params;
    const { page = 1, aspect, sort = "recent", sentiment } = req.query;
    const pageSize = 20;

    const filter = { entitySlug: slug };
    if (aspect) filter.aspect = aspect;
    // Filter by sentiment if provided (e.g., "positive", "negative", "neutral")
    if (sentiment) {
      filter.sentiment = sentiment;
    }

    const sortMap = { recent: { createdAt: -1 }, sentiment: { sentiment: -1 } };
    const sortOption = sortMap[sort] || { createdAt: -1 };

    const cacheKey = `reviews:${slug}:${page}:${aspect||''}:${sentiment||''}:${sort}`;
    const cached = await getJson(cacheKey);
    if (cached) return res.json({ reviews: cached, page: Number(page), pageSize });

    const reviews = await Review.find(filter)
      .sort(sortOption)
      .skip((Number(page) - 1) * pageSize)
      .limit(pageSize)
      .lean();

    await setJson(cacheKey, reviews, TTL.REVIEWS);
    return res.json({ reviews, page: Number(page), pageSize });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}


