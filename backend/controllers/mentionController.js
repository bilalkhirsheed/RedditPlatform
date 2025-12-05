// controllers/fetchMentionsController.js
import Snoowrap from "snoowrap";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import Mention from "../models/Mention.js";
import { getCache, setCache } from "../config/redis.js";

dotenv.config();

// --- Initialize Reddit API Client ---
const reddit = new Snoowrap({
  userAgent: process.env.REDDIT_USER_AGENT,
  clientId: process.env.REDDIT_CLIENT_ID,
  clientSecret: process.env.REDDIT_CLIENT_SECRET,
  refreshToken: process.env.REDDIT_REFRESH_TOKEN,
});

// --- Load Subreddits from File (200+) ---
const filePath = path.resolve("./data/SubReddits.txt");
const fileData = fs.readFileSync(filePath, "utf-8");
const subreddits = [
  ...new Set(
    fileData
      .split("\n")
      .map((s) => s.trim())
      .filter((s) => s && !s.startsWith("#")) // Filter comments
  ),
];
console.log(`📜 Loaded ${subreddits.length} travel subreddits`);

// ==============================
// Controller: Fetch & Store Mentions
// ==============================
export const fetchAndStoreMentions = async (req, res) => {
  try {
    console.log("🚀 Starting large-scale data ingestion...");
    let totalSaved = 0;
    let totalSkipped = 0;
    let bannedSubs = [];
    let processedSubs = 0;

    const now = Date.now();
    const eighteenMonthsMs = 18 * 30 * 24 * 60 * 60 * 1000;

    for (const sub of subreddits) {
      processedSubs++;
      console.log(`📥 [${processedSubs}/${subreddits.length}] Fetching r/${sub}...`);

      try {
        const cacheKey = `reddit:hot:${sub}`;

        // --- Fetch from cache or Reddit ---
        let posts = await getCache(cacheKey);
        if (!posts) {
          try {
            posts = await reddit.getHot(sub, { limit: 20 });
            await setCache(cacheKey, posts, 900);
            console.log(`✨ Cached posts for r/${sub}`);
          } catch (fetchError) {
            // Handle banned/private/not found subreddits
            if (fetchError.statusCode === 404) {
              console.warn(`⚠️ r/${sub} is banned, private, or doesn't exist. Skipping...`);
              bannedSubs.push(sub);
              continue;
            } else if (fetchError.statusCode === 403) {
              console.warn(`⚠️ r/${sub} is private or restricted. Skipping...`);
              bannedSubs.push(sub);
              continue;
            } else {
              throw fetchError; // Re-throw other errors
            }
          }
        } else {
          console.log(`🌀 Using cached posts for r/${sub}`);
        }

        // --- Process posts ---
        for (const post of posts) {
          // --- Skip spam, deleted, or old posts ---
          if (
            !post ||
            post.removed_by_category ||
            !post.title ||
            post.author?.name === "[deleted]" ||
            post.selftext === "[removed]" ||
            post.selftext === "" ||
            post.ups < 2
          ) {
            totalSkipped++;
            continue;
          }

          // --- Skip posts older than 18 months ---
          const postAgeMs = now - post.created_utc * 1000;
          if (postAgeMs > eighteenMonthsMs) {
            totalSkipped++;
            continue;
          }

          const exists = await Mention.findOne({ mentionId: post.id });
          if (exists) continue;

          // --- Recursive comments extraction ---
          let comments = [];
          try {
            const commentCacheKey = `reddit:comments:${post.id}`;
            let postWithComments = await getCache(commentCacheKey);
            if (!postWithComments) {
              postWithComments = await reddit
                .getSubmission(post.id)
                .expandReplies({ limit: 20, depth: 2 });
              await setCache(commentCacheKey, postWithComments, 900);
              console.log(`✨ Cached comments for ${post.id}`);
            } else {
              console.log(`🌀 Using cached comments for ${post.id}`);
            }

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

          // --- Clean text for NLP ---
          const cleanText = post.selftext
            ? post.selftext.replace(/\s+/g, " ").trim().slice(0, 1000)
            : "";

          // --- Save mention ---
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
          console.log(`✅ Saved: ${post.title.slice(0, 80)}...`);
        }

        // --- Rate limiting: Add delay between subreddits ---
        await new Promise((resolve) => setTimeout(resolve, 1000)); // 1 second delay

      } catch (subError) {
        // Catch any errors for this subreddit and continue
        console.error(`❌ Failed to process r/${sub}:`, subError.message);
        continue;
      }
    }

    console.log(`\n🎯 Total saved: ${totalSaved} | Skipped: ${totalSkipped}`);
    if (bannedSubs.length > 0) {
      console.log(`⛔ Banned/Private subreddits (${bannedSubs.length}):`, bannedSubs.join(", "));
    }

    res.status(200).json({
      message: `✅ ${totalSaved} mentions stored successfully (skipped ${totalSkipped})`,
      bannedSubreddits: bannedSubs,
      processedSubreddits: processedSubs,
    });
  } catch (error) {
    console.error("❌ Error during Reddit data ingestion:", error);
    res.status(500).json({ error: "Failed to fetch and store mentions." });
  }
};