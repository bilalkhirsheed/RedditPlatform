import mongoose from "mongoose";

const trackingEventSchema = new mongoose.Schema({
  affiliateId: { type: String, index: true, required: true }, // Google Places ID or Booking.com ID
  service: { type: String, enum: ["googlePlaces", "bookingCom"], index: true }, // Which service the affiliate ID belongs to
  userId: { type: String },
  entitySlug: { type: String, index: true }, // Auto-resolved from entity
  entityId: { type: mongoose.Schema.Types.ObjectId, ref: "Entity" }, // Reference to entity
  source: { type: String }, // Where the click came from (e.g., "entity-page", "search-results")
  ip: { type: String },
  ua: { type: String },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("TrackingEvent", trackingEventSchema);


