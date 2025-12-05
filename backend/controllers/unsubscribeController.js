import Subscription from "../models/Subscription.js";

export async function postUnsubscribe(req, res) {
  try {
    const { userId, email } = req.body || {};
    if (!userId && !email) return res.status(400).json({ error: "userId or email required" });
    const filter = userId ? { userId } : { email };
    const doc = await Subscription.findOneAndUpdate(filter, { subscribed: false, updatedAt: new Date() }, { upsert: true, new: true });
    return res.json({ ok: true, subscribed: doc.subscribed });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}


