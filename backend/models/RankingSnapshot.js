import mongoose from "mongoose";

const rankingSnapshotSchema = new mongoose.Schema({
  snapshotDate: { type: Date, required: true, unique: true, index: true },
  year: { type: Number, required: true },
  month: { type: Number, required: true }, // 1-12
  
  // Top entities at time of snapshot
  topEntities: [{
    entityId: { type: mongoose.Schema.Types.ObjectId, ref: "Entity" },
    entityName: { type: String, required: true },
    slug: { type: String },
    redditScore: { type: Number, required: true },
    mentionCount: { type: Number },
    uniqueUsers: { type: Number },
    category: { type: String },
    rank: { type: Number }, // Position in ranking (1, 2, 3, ...)
    previousRank: { type: Number }, // Rank from previous month
    rankChange: { type: Number }, // +5 means moved up 5 positions, -3 means down 3
    scoreChange: { type: Number }, // Change in redditScore from previous month
  }],
  
  // Summary statistics
  totalEntities: { type: Number },
  totalMentions: { type: Number },
  totalActiveEntities: { type: Number },
  
  // Biggest gainers and losers
  biggestGainers: [{
    entityName: { type: String },
    rankChange: { type: Number },
    scoreChange: { type: Number },
  }],
  
  biggestLosers: [{
    entityName: { type: String },
    rankChange: { type: Number },
    scoreChange: { type: Number },
  }],
  
  // New entries (entities that entered top 100)
  newEntries: [{
    entityName: { type: String },
    rank: { type: Number },
    redditScore: { type: Number },
  }],
  
  createdAt: { type: Date, default: Date.now },
});

// Compound index for querying by year/month
rankingSnapshotSchema.index({ year: 1, month: 1 });

export default mongoose.model("RankingSnapshot", rankingSnapshotSchema);



