// models/Entity.js
import mongoose from "mongoose";
import slugify from "slugify";

const entitySchema = new mongoose.Schema({
  type: { type: String, required: true }, // e.g. "hotel", "destination", "airline", "cruise", "activity"
  name: { type: String, required: true },
  slug: { type: String, unique: true },
  
  // Geographic data
  geo: { type: String, default: null },
  country: { type: String, default: null },
  city: { type: String, default: null },
  coordinates: {
    lat: { type: Number },
    lng: { type: Number }
  },
  
  // Aliases and variations
  aliases: [{ type: String }],
  
  // Categorization
  tags: [{ type: String }], // luxury, budget, family, solo, etc.
  category: { type: String }, // hotels, destinations, airlines, cruises, activities
  
  // External API references
  externalIds: {
    bookingCom: { type: String },
    googlePlaces: { type: String }
  },
  
  // Image URL (from Google Places, Unsplash, etc.)
  image: { type: String, default: null },
  
  // Ranking data
  redditScore: { type: Number, default: 0 },
  mentionCount: { type: Number, default: 0 },
  uniqueUsers: { type: Number, default: 0 },
  lastMention: { type: Date },
  
  // Flexible attributes
  attrs: { type: Map, of: String },
  
  // Metadata
  isActive: { type: Boolean, default: true },
  confidence: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Add indexes for better performance
entitySchema.index({ name: 1 });
entitySchema.index({ isActive: 1 });
entitySchema.index({ type: 1 });
entitySchema.index({ category: 1 });
entitySchema.index({ updatedAt: -1 });
entitySchema.index({ redditScore: -1 });
entitySchema.index({ isActive: 1, type: 1, redditScore: -1 }); // Compound index for fuzzy matcher

// Automatically generate slug before saving
entitySchema.pre("save", function (next) {
  if (this.name && !this.slug) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
  next();
});

const Entity = mongoose.model("Entity", entitySchema);
export default Entity;
