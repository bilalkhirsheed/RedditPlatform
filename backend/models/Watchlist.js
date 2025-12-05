import mongoose from "mongoose";

const watchlistSchema = new mongoose.Schema({
  userId: { type: String, index: true },
  entitySlug: { type: String, index: true },
  createdAt: { type: Date, default: Date.now }
});

watchlistSchema.index({ userId: 1, entitySlug: 1 }, { unique: true });

export default mongoose.model("Watchlist", watchlistSchema);


