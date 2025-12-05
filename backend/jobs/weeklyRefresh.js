import mongoose from "mongoose";
import dotenv from "dotenv";
import Snoowrap from "snoowrap";
import fs from "fs";
import path from "path";
import { fileURLToPath } from 'url';
import Mention from "../models/Mention.js";
import Entity from "../models/Entity.js";
import { getCache, setCache } from "../config/redis.js";
// Note: Full pipeline processing happens through enhanced pipeline
import { runEnhancedPipeline } from "../nlp/enhancedPipeline.js";
import searchService from "../services/searchService.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Reddit API Client
const reddit = new Snoowrap({
  userAgent: process.env.REDDIT_USER_AGENT,
  clientId: process.env.REDDIT_CLIENT_ID,
  clientSecret: process.env.REDDIT_CLIENT_SECRET,
  refreshToken: process.env.REDDIT_REFRESH_TOKEN,
});

// Load Subreddits from File
const filePath = path.resolve(__dirname, "../data/SubReddits.txt");
const fileData = fs.readFileSync(filePath, "utf-8");
const subreddits = [
  ...new Set(
    fileData
      .split("\n")
      .map((s) => s.trim())
      .filter((s) => s && !s.startsWith("#"))
  ),
];

async function weeklyRefresh() {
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

    console.log("🔄 Starting Weekly Full Refresh...");
    
    const now = Date.now();
    const eighteenMonthsMs = 18 * 30 * 24 * 60 * 60 * 1000;
    
    let totalSaved = 0;
    let totalUpdated = 0;
    let totalSkipped = 0;
    let bannedSubs = [];
    let processedSubs = 0;

    // Step 1: Fetch ALL posts from Reddit (full refresh)
    console.log("\n📥 Step 1: Fetching all posts from Reddit...");
    for (const sub of subreddits) {
      processedSubs++;
      console.log(`📥 [${processedSubs}/${subreddits.length}] Fetching r/${sub}...`);

      try {
        // Don't use cache - get fresh data
        let posts;
        try {
          posts = await reddit.getHot(sub, { limit: 20 });
        } catch (fetchError) {
          if (fetchError.statusCode === 404 || fetchError.statusCode === 403) {
            bannedSubs.push(sub);
            continue;
          }
          throw fetchError;
        }

        for (const post of posts) {
          // Skip spam, deleted, or old posts
          if (
            !post ||
            post.removed_by_category ||
            !post.title ||
            post.author?.name === "[deleted]" ||
            post.selftext === "[removed]" ||
            post.ups < 2
          ) {
            totalSkipped++;
            continue;
          }

          // Skip posts older than 18 months
          const postAgeMs = now - post.created_utc * 1000;
          if (postAgeMs > eighteenMonthsMs) {
            totalSkipped++;
            continue;
          }

          // Check if exists
          const exists = await Mention.findOne({ mentionId: post.id });
          
          if (exists) {
            // Update existing mention (upvotes, comments might have changed)
            await Mention.findByIdAndUpdate(exists._id, {
              upvotes: post.ups,
              updatedAt: new Date()
            });
            totalUpdated++;
            continue;
          }

          // Fetch comments
          let comments = [];
          try {
            const postWithComments = await reddit
              .getSubmission(post.id)
              .expandReplies({ limit: 20, depth: 2 });

            comments =
              postWithComments.comments
                ?.filter(
                  (c) =>
                    c &&
                    c.body &&
                    c.body.length > 10 &&
                    c.body !== "[removed]" &&
                    c.author?.name !== "[deleted]"
                )
                .slice(0, 20)
                .map((c) => ({
                  commentId: c.id,
                  author: c.author?.name || "N/A",
                  text: c.body.replace(/\n/g, " "),
                  upvotes: c.ups || 0,
                  createdAt: new Date(c.created_utc * 1000),
                })) || [];
          } catch (err) {
            console.error(`⚠️ Error fetching comments for ${post.id}:`, err.message);
          }

          const cleanText = post.selftext
            ? post.selftext.replace(/\s+/g, " ").trim().slice(0, 1000)
            : "";

          // Save new mention
          const mention = new Mention({
            mentionId: post.id,
            subreddit: post.subreddit.display_name,
            author: post.author?.name || "N/A",
            title: post.title,
            text: cleanText,
            url: `https://reddit.com${post.permalink}`,
            upvotes: post.ups,
            createdAt: new Date(post.created_utc * 1000),
            comments,
            entities: [],
            aspects: [],
            is_deleted: false,
          });

          await mention.save();
          totalSaved++;
        }

        await new Promise((resolve) => setTimeout(resolve, 1000));

      } catch (subError) {
        console.error(`❌ Failed to process r/${sub}:`, subError.message);
        continue;
      }
    }

    console.log(`\n📊 Fetch Summary: Saved ${totalSaved}, Updated ${totalUpdated}, Skipped ${totalSkipped}`);

    // Step 2: Run FULL Enhanced NLP Pipeline on ALL mentions
    console.log("\n🔄 Step 2: Running Enhanced NLP Pipeline on ALL mentions...");
    console.log("   This includes: Entity recognition, sentiment analysis, geo-context, external APIs, tags, aliases, ranking...");
    
    const pipelineResults = await runEnhancedPipeline({ 
      // No limit - processes ALL mentions in database
      skipConnectionCheck: true, // Use existing connection
      closeConnection: false // Don't close connection (scheduler manages it)
    });
    
    console.log(`✅ Enhanced Pipeline Complete:`);
    console.log(`   - Processed ${pipelineResults.processed} mentions`);
    console.log(`   - Updated ${pipelineResults.entitiesUpdated} entities`);

    // Step 5: Sync to Typesense
    console.log("\n🔄 Step 5: Syncing all entities to Typesense...");
    try {
      await searchService.syncAllEntities();
      console.log("✅ Typesense sync complete");
    } catch (error) {
      console.warn("⚠️ Typesense sync failed (will use MongoDB fallback):", error.message);
    }

    console.log("\n✅ Weekly Full Refresh Complete!");
    return {
      saved: totalSaved,
      updated: totalUpdated,
      skipped: totalSkipped,
      pipelineProcessed: pipelineResults.processed,
      entitiesUpdated: pipelineResults.entitiesUpdated,
    };

  } catch (error) {
    console.error("❌ Error during weekly refresh:", error);
    throw error;
  } finally {
    if (connectionEstablished) {
      await mongoose.connection.close();
    }
  }
}

export default weeklyRefresh;

