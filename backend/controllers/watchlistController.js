import Watchlist from "../models/Watchlist.js";

export async function postWatchlist(req, res) {
  try {
    const { userId, entitySlug } = req.body || {};
    if (!userId || !entitySlug) return res.status(400).json({ error: "userId and entitySlug required" });
    await Watchlist.updateOne({ userId, entitySlug }, { $setOnInsert: { createdAt: new Date() } }, { upsert: true });
    return res.status(201).json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}


