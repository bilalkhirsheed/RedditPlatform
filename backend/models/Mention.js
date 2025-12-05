// models/Mention.js
import mongoose from "mongoose";

const commentSchema = new mongoose.Schema({
  commentId: String,
  author: String,
  text: String, 
  upvotes: Number,
  sentiment: {
    type: String,
    enum: ["positive", "neutral", "negative"],
    default: "neutral",
  },
  confidence: Number,
  createdAt: Date,
});

const mentionSchema = new mongoose.Schema({
  mentionId: { type: String, required: true }, // same as postId
  entity_id: { type: mongoose.Schema.Types.ObjectId, ref: "Entity" },
  subreddit: String,
  author: String,
  title: String,
  text: String, // post body / content
  url: String,
  upvotes: Number,
  
  // Sentiment analysis
  sentiment: {
    type: String,
    enum: ["positive", "neutral", "negative"],
    default: "neutral",
  },
  confidence: Number,
  
  // Entity recognition
  entities: [String],
  primaryEntity: String, // main entity mentioned
  entityConfidence: Number, // confidence in entity match
  
  // Ranking algorithm fields
  uniqueUsers: { type: Number, default: 1 },
  lastMention: { type: Date, default: Date.now },
  
  // Anti-gaming fields
  userKarma: { type: Number, default: 0 },
  burstScore: { type: Number, default: 0 },
  
  // NLP aspects
  aspects: [String], // cleanliness, wifi, service, location, etc.
  
  // Comments
  comments: [commentSchema],
  
  // Data quality
  is_deleted: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Automatically update updatedAt field
mentionSchema.pre("save", function (next) {
  this.updatedAt = new Date();
  next();
});

// Add indexes for better query performance
mentionSchema.index({ createdAt: -1 }); // For sorting by creation date
mentionSchema.index({ is_deleted: 1 }); // For filtering deleted mentions
mentionSchema.index({ entities: 1 }); // For entity lookups

const Mention = mongoose.model("Mention", mentionSchema);
export default Mention;
