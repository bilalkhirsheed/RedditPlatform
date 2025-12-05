import mongoose from "mongoose";

const consentSchema = new mongoose.Schema({
  userId: { type: String, index: true },
  email: { type: String },
  marketing: { type: Boolean, default: false },
  timestamp: { type: Date, default: Date.now },
  source: { type: String }
});

export default mongoose.model("Consent", consentSchema);


