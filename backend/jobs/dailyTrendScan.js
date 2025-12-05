import mongoose from "mongoose";
import dotenv from "dotenv";
import Mention from "../models/Mention.js";
import Entity from "../models/Entity.js";

dotenv.config();

async function dailyTrendScan() {
  let connectionEstablished = false;
  
  try {
    // Connect to MongoDB if not already connected
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect("mongodb+srv://db_username_info:redditplatform@cluster0.rlcf0ld.mongodb.net/test?retryWrites=true&w=majority&appName=Cluster0", {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
      connectionEstablished = true;
      console.log("🚀 Connected to MongoDB");
    }

    console.log("📈 Starting Daily Trend Scan...");

    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const twoDaysAgo = new Date(now.getTime() - 48 * 60 * 60 * 1000);

    // Step 1: Count mentions per entity in last 24 hours
    console.log("\n📊 Step 1: Analyzing mentions from last 24 hours...");
    
    const recentMentions = await Mention.find({
      is_deleted: { $ne: true },
      createdAt: { $gte: oneDayAgo }
    });

    console.log(`   Found ${recentMentions.length} mentions in last 24h`);

    // Step 2: Count mentions per entity (last 24h vs previous 24h)
    const entityMentionCounts = {};
    
    for (const mention of recentMentions) {
      const entities = mention.entities || [];
      for (const entityName of entities) {
        if (!entityMentionCounts[entityName]) {
          entityMentionCounts[entityName] = {
            recent: 0,
            previous: 0,
            momentum: 0
          };
        }
        entityMentionCounts[entityName].recent++;
      }
    }

    // Step 3: Count mentions from previous 24h period (24-48h ago)
    const previousMentions = await Mention.find({
      is_deleted: { $ne: true },
      createdAt: { $gte: twoDaysAgo, $lt: oneDayAgo }
    });

    for (const mention of previousMentions) {
      const entities = mention.entities || [];
      for (const entityName of entities) {
        if (entityMentionCounts[entityName]) {
          entityMentionCounts[entityName].previous++;
        }
      }
    }

    // Step 4: Calculate momentum (growth rate)
    console.log("\n📈 Step 2: Calculating momentum...");
    const trendingEntities = [];
    
    for (const [entityName, counts] of Object.entries(entityMentionCounts)) {
      counts.momentum = counts.recent - counts.previous;
      
      // Find entity in database
      const entity = await Entity.findOne({ name: entityName, isActive: true });
      if (entity) {
        trendingEntities.push({
          entity: entity,
          recentMentions: counts.recent,
          previousMentions: counts.previous,
          momentum: counts.momentum,
          growthRate: counts.previous > 0 
            ? ((counts.recent - counts.previous) / counts.previous * 100).toFixed(1)
            : counts.recent > 0 ? 'new' : '0'
        });
      }
    }

    // Step 5: Sort by momentum and identify trends
    trendingEntities.sort((a, b) => b.momentum - a.momentum);
    
    const topTrending = trendingEntities.slice(0, 20);
    const emerging = trendingEntities.filter(e => 
      e.recentMentions >= 5 && e.momentum >= 3
    ).slice(0, 10);

    console.log("\n🔥 Top Trending Entities (Last 24h):");
    topTrending.slice(0, 10).forEach((item, index) => {
      console.log(`   ${index + 1}. ${item.entity.name}`);
      console.log(`      📊 Mentions: ${item.previousMentions} → ${item.recentMentions} (+${item.momentum})`);
      console.log(`      📈 Growth: ${item.growthRate}%`);
    });

    console.log("\n⭐ Emerging Destinations:");
    emerging.slice(0, 5).forEach((item, index) => {
      console.log(`   ${index + 1}. ${item.entity.name} - ${item.recentMentions} mentions, +${item.momentum} momentum`);
    });

    // Step 6: Update entity trending flags (optional - if you add trending field)
    // For now, we'll just log the trends
    // You could add a `trendingScore` or `momentum` field to Entity model

    console.log("\n✅ Daily Trend Scan Complete!");
    
    return {
      totalMentions: recentMentions.length,
      trendingEntities: topTrending.length,
      emergingDestinations: emerging.length,
    };

  } catch (error) {
    console.error("❌ Error during daily trend scan:", error);
    throw error;
  } finally {
    if (connectionEstablished) {
      await mongoose.connection.close();
    }
  }
}

export default dailyTrendScan;

