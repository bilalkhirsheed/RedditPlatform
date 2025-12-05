import mongoose from "mongoose";
import dotenv from "dotenv";
import Snoowrap from "snoowrap";
import fs from "fs";
import path from "path";
import { fileURLToPath } from 'url';
import Mention from "../models/Mention.js";
import { getCache, setCache } from "../config/redis.js";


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

async function dailyRedditFetch() {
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

    console.log("📥 Starting Daily Reddit Fetch (Last 24 Hours)...");
    
    const now = Date.now();
    const oneDayAgo = Math.floor((now - 24 * 60 * 60 * 1000) / 1000); // 24 hours ago in Unix timestamp
    const eighteenMonthsMs = 18 * 30 * 24 * 60 * 60 * 1000;
    
    let totalSaved = 0;
    let totalSkipped = 0;
    let bannedSubs = [];
    let processedSubs = 0;

    for (const sub of subreddits) {
      processedSubs++;
      console.log(`📥 [${processedSubs}/${subreddits.length}] Fetching r/${sub}...`);

      try {
        // Don't use cache for daily fetch - we want fresh data
        // Use getNew() instead of getHot() - it returns newest posts first, more efficient for 24h fetch
        let posts;
        try {
          posts = await reddit.getNew(sub, { limit: 50 }); // Get newest posts (50 should be enough for 24h)
        } catch (fetchError) {
          if (fetchError.statusCode === 404 || fetchError.statusCode === 403) {
            console.warn(`⚠️ r/${sub} is banned, private, or doesn't exist. Skipping...`);
            bannedSubs.push(sub);
            continue;
          }
          throw fetchError;
        }

        // Filter to only NEW posts from last 24 hours
        // Since getNew() returns newest first, we can stop early when we hit posts older than 24h
        const newPosts = [];
        for (const post of posts) {
          const postAge = post.created_utc;
          if (postAge >= oneDayAgo) {
            // Still within 24 hours
            newPosts.push(post);
          } else {
            // Posts are sorted newest first, so all remaining posts are older than 24h
            break; // Stop filtering early for better performance
          }
        }

        console.log(`   📊 Found ${newPosts.length} new posts from last 24h (checked ${posts.length} posts)`);

        // Process new posts
        for (const post of newPosts) {
          // Skip spam, deleted, or low-quality posts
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

         
          const exists = await Mention.findOne({ mentionId: post.id });
          if (exists) {
            // Update upvotes if changed
            if (exists.upvotes !== post.ups) {
              await Mention.findByIdAndUpdate(exists._id, { upvotes: post.ups });
              console.log(`   🔄 Updated upvotes for ${post.id}`);
            }
            continue;
          }

          // Fetch comments for new posts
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

          // Clean text for NLP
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
          console.log(`   ✅ Saved: ${post.title.slice(0, 60)}...`);
        }

        // Rate limiting: Add delay between subreddits
        await new Promise((resolve) => setTimeout(resolve, 1000));

      } catch (subError) {
        console.error(`❌ Failed to process r/${sub}:`, subError.message);
        continue;
      }
    }

    console.log(`\n📊 Daily Fetch Summary:`);
    console.log(`   ✅ Saved: ${totalSaved} new mentions`);
    console.log(`   ⏭️ Skipped: ${totalSkipped} mentions`);
    console.log(`   ⛔ Banned/Private: ${bannedSubs.length} subreddits`);

    // Process new mentions through NLP pipeline if any were saved
    if (totalSaved > 0) {
      console.log(`\n🔄 Processing ${totalSaved} new mentions through NLP pipeline...`);
      // The pipeline will handle entity extraction and ranking
      // We'll call a modified version that processes only new mentions
    }

    return {
      saved: totalSaved,
      skipped: totalSkipped,
      bannedSubs: bannedSubs.length,
    };

  } catch (error) {
    console.error("❌ Error during daily Reddit fetch:", error);
    throw error;
  } finally {
    if (connectionEstablished) {
      await mongoose.connection.close();
    }
  }
}

export default dailyRedditFetch;

