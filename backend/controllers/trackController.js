import TrackingEvent from "../models/TrackingEvent.js";
import Entity from "../models/Entity.js";

export async function trackAffiliate(req, res) {
  try {
    const { affiliate_id } = req.params;
    const { userId, source } = req.query;

    // Try to find entity by Google Places ID first
    let entity = await Entity.findOne({
      "externalIds.googlePlaces": affiliate_id,
      isActive: true
    }).select("slug _id name").lean();

    let service = "googlePlaces";
    let entitySlug = null;
    let entityId = null;

    // If not found, try Booking.com ID (for future use)
    if (!entity) {
      entity = await Entity.findOne({
        "externalIds.bookingCom": affiliate_id,
        isActive: true
      }).select("slug _id name").lean();
      
      if (entity) {
        service = "bookingCom";
      }
    }

    // If entity found, use its slug and ID
    if (entity) {
      entitySlug = entity.slug;
      entityId = entity._id;
    }

    // Create tracking event
    await TrackingEvent.create({
      affiliateId: affiliate_id,
      service: service,
      userId: userId || null,
      entitySlug: entitySlug,
      entityId: entityId,
      source: source || "unknown",
      ip: req.ip || req.headers["x-forwarded-for"] || req.connection.remoteAddress,
      ua: req.get("user-agent") || null,
    });

    // Return success with entity info if found
    return res.json({ 
      ok: true,
      tracked: true,
      service: service,
      entity: entity ? {
        slug: entitySlug,
        name: entity.name
      } : null,
      message: entity 
        ? `Tracked click for ${service} affiliate ID, linked to entity: ${entity.name}` 
        : `Tracked click for ${service} affiliate ID (entity not found in database)`
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}


