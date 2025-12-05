import mongoose from "mongoose";
import dotenv from "dotenv";
import Entity from "../models/Entity.js";
import RankingSnapshot from "../models/RankingSnapshot.js";
import rankingEngine from "../nlp/rankingEngine.js";

dotenv.config();

async function monthlySnapshots() {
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

    console.log("📊 Starting Monthly Ranking Snapshots...");

    const now = new Date();
    const snapshotDate = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0); // First of month
    const year = now.getFullYear();
    const month = now.getMonth() + 1; // 1-12

    // Check if snapshot already exists for this month
    const existingSnapshot = await RankingSnapshot.findOne({ year, month });
    if (existingSnapshot) {
      console.log(`⚠️ Snapshot for ${year}-${month} already exists, updating...`);
      await RankingSnapshot.deleteOne({ _id: existingSnapshot._id });
    }

    // Step 1: Get top 100 entities by redditScore
    console.log("\n📈 Step 1: Getting top 100 entities...");
    const topEntities = await Entity.find({ isActive: true })
      .sort({ redditScore: -1 })
      .limit(100)
      .select("name slug redditScore mentionCount uniqueUsers category type")
      .lean();

    console.log(`   Found ${topEntities.length} top entities`);

    // Step 2: Get previous month's snapshot for comparison
    const previousMonth = month === 1 ? 12 : month - 1;
    const previousYear = month === 1 ? year - 1 : year;
    const previousSnapshot = await RankingSnapshot.findOne({ 
      year: previousYear, 
      month: previousMonth 
    });

    // Create map of previous rankings for comparison
    const previousRankings = new Map();
    if (previousSnapshot && previousSnapshot.topEntities) {
      previousSnapshot.topEntities.forEach((entity, index) => {
        previousRankings.set(entity.entityName, {
          rank: index + 1,
          redditScore: entity.redditScore,
        });
      });
    }

    // Step 3: Build current snapshot with comparison data
    console.log("\n📊 Step 2: Building snapshot with comparisons...");
    const topEntitiesWithRank = topEntities.map((entity, index) => {
      const rank = index + 1;
      const previous = previousRankings.get(entity.name) || null;
      
      return {
        entityId: entity._id,
        entityName: entity.name,
        slug: entity.slug || entity.name.toLowerCase().replace(/\s+/g, '-'),
        redditScore: entity.redditScore || 0,
        mentionCount: entity.mentionCount || 0,
        uniqueUsers: entity.uniqueUsers || 0,
        category: entity.category || entity.type || 'destination',
        rank: rank,
        previousRank: previous ? previous.rank : null,
        rankChange: previous ? previous.rank - rank : null, // Positive = moved up
        scoreChange: previous ? (entity.redditScore || 0) - previous.redditScore : null,
      };
    });

    // Step 4: Identify biggest gainers (moved up in rankings)
    console.log("\n📈 Step 3: Identifying biggest gainers and losers...");
    const biggestGainers = topEntitiesWithRank
      .filter(e => e.rankChange !== null && e.rankChange > 0)
      .sort((a, b) => b.rankChange - a.rankChange)
      .slice(0, 10)
      .map(e => ({
        entityName: e.entityName,
        rankChange: e.rankChange,
        scoreChange: e.scoreChange,
      }));

    // Step 5: Identify biggest losers (moved down in rankings)
    const biggestLosers = topEntitiesWithRank
      .filter(e => e.rankChange !== null && e.rankChange < 0)
      .sort((a, b) => a.rankChange - b.rankChange)
      .slice(0, 10)
      .map(e => ({
        entityName: e.entityName,
        rankChange: e.rankChange, // Negative number
        scoreChange: e.scoreChange,
      }));

    // Step 6: Identify new entries (entities that weren't in top 100 last month)
    const newEntries = topEntitiesWithRank
      .filter(e => e.previousRank === null)
      .slice(0, 10)
      .map(e => ({
        entityName: e.entityName,
        rank: e.rank,
        redditScore: e.redditScore,
      }));

    // Step 7: Get summary statistics
    const totalEntities = await Entity.countDocuments({ isActive: true });
    const totalActiveEntities = await Entity.countDocuments({ 
      isActive: true, 
      redditScore: { $gt: 0 } 
    });

    // Step 8: Create and save snapshot
    const snapshot = new RankingSnapshot({
      snapshotDate,
      year,
      month,
      topEntities: topEntitiesWithRank,
      totalEntities,
      totalActiveEntities,
      biggestGainers,
      biggestLosers,
      newEntries,
    });

    await snapshot.save();

    // Step 9: Print summary
    console.log("\n✅ Monthly Snapshot Created!");
    console.log(`📅 Snapshot Date: ${year}-${String(month).padStart(2, '0')}`);
    console.log(`📊 Top Entities: ${topEntitiesWithRank.length}`);
    console.log(`📈 Biggest Gainers: ${biggestGainers.length}`);
    if (biggestGainers.length > 0) {
      console.log("   🏆 Top 3 Gainers:");
      biggestGainers.slice(0, 3).forEach((g, i) => {
        console.log(`      ${i + 1}. ${g.entityName} - Moved up ${g.rankChange} positions`);
      });
    }
    console.log(`📉 Biggest Losers: ${biggestLosers.length}`);
    if (biggestLosers.length > 0) {
      console.log("   📉 Top 3 Losers:");
      biggestLosers.slice(0, 3).forEach((l, i) => {
        console.log(`      ${i + 1}. ${l.entityName} - Moved down ${Math.abs(l.rankChange)} positions`);
      });
    }
    console.log(`⭐ New Entries: ${newEntries.length}`);

    return {
      snapshotId: snapshot._id,
      year,
      month,
      topEntitiesCount: topEntitiesWithRank.length,
      gainers: biggestGainers.length,
      losers: biggestLosers.length,
      newEntries: newEntries.length,
    };

  } catch (error) {
    console.error("❌ Error during monthly snapshots:", error);
    throw error;
  } finally {
    if (connectionEstablished) {
      await mongoose.connection.close();
    }
  }
}

export default monthlySnapshots;

