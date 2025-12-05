import mongoose from "mongoose";
import dotenv from "dotenv";
import dataQualityService from "./dataQualityService.js";
import rankingEngine from "./rankingEngine.js";

dotenv.config();

async function runNightlyCleanup() {
  try {
    // Only connect if not already connected (for when called directly)
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect("mongodb+srv://db_username_info:redditplatform@cluster0.rlcf0ld.mongodb.net/test?retryWrites=true&w=majority&appName=Cluster0", {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
      console.log("🌙 Connected to MongoDB for Nightly Cleanup");
    }

    console.log("🌙 Starting Nightly Cleanup Job...");
    console.log("🗑️ Step 1: Removing deleted content...");
    const deletedCount = await dataQualityService.removeDeletedContent();
    
    console.log("🧹 Step 2: Cleaning up inactive entities...");
    const cleanedCount = await dataQualityService.cleanupInactiveEntities();
    
    console.log("🎯 Step 3: Improving entity confidence...");
    const improvedCount = await dataQualityService.improveEntityConfidence();
    
    console.log("📈 Step 4: Recalculating rankings...");
    const rankingResults = await rankingEngine.updateAllScores();
    
    console.log("\n✅ Nightly Cleanup Complete!");
    console.log(`📊 Summary:`);
    console.log(`   - Deleted ${deletedCount} mentions`);
    console.log(`   - Cleaned ${cleanedCount} entities`);
    console.log(`   - Improved ${improvedCount} entities`);
    console.log(`   - Updated ${rankingResults.length} rankings`);
    
  } catch (error) {
    console.error("❌ Nightly cleanup failed:", error);
  } finally {
    // Only close connection if we opened it (not when called from scheduler)
    if (mongoose.connection.readyState === 1 && process.argv[1]?.includes('nightlyCleanup')) {
      await mongoose.connection.close();
    }
  }
}

// Export function for scheduler, but also allow running directly
export default runNightlyCleanup;

// Run if called directly (not imported)
if (import.meta.url === `file://${process.argv[1]}`) {
  runNightlyCleanup();
}
