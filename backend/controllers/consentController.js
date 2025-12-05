import Consent from "../models/Consent.js";

export async function postConsent(req, res) {
  try {
    const { userId, email, marketing, source } = req.body || {};
    const doc = await Consent.create({ userId, email, marketing, source });
    return res.status(201).json({ ok: true, id: doc._id });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}


