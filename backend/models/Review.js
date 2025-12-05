import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema({
  entitySlug: { type: String, index: true, required: true },
  mentionId: { type: mongoose.Schema.Types.ObjectId, ref: "Mention" },
  author: { type: String },
  aspect: { type: String },
  sentiment: { type: String },
  text: { type: String },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("Review", reviewSchema);


