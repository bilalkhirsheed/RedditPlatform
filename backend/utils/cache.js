import { getCache, setCache } from "../config/redis.js";

const TTL = {
  RANKINGS: 3600, // 1h
  ENTITY: 86400,  // 24h
  SEARCH: 1800,   // 30m
  TAGS: 86400,    // 24h
  TRENDING: 3600, // 1h
  LISTS: 3600,    // 1h
  REVIEWS: 1800,  // 30m
  DIGEST: 1800    // 30m
};

async function getJson(key) {
  const data = await getCache(key);
  if (data) return data;
  return null;
}

async function setJson(key, value, ttlSeconds) {
  await setCache(key, value, ttlSeconds);
}

export { TTL, getJson, setJson };


