
import mongoose from "mongoose";
import dotenv from "dotenv";
import axios from "axios";
import crypto from "crypto";
import Mention from "../models/Mention.js";
import Entity from "../models/Entity.js";
import { getCache, setCache } from "../config/redis.js";

dotenv.config();

// MongoDB Connection
await mongoose.connect("mongodb+srv://db_username_info:redditplatform@cluster0.rlcf0ld.mongodb.net/test?retryWrites=true&w=majority&appName=Cluster0", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

console.log("🚀 Connected to MongoDB");


// Helper to call FastAPI microservices with Redis caching
async function getEntities(text) {
  // Create cache key from text hash
  const textHash = crypto.createHash('md5').update(text).digest('hex');
  const cacheKey = `entities:${textHash}`;

  // Try to get from cache
  const cached = await getCache(cacheKey);
  if (cached) {
    console.log('✨ Using cached entities result');
    return cached;
  }

  // If not in cache, call API
  const res = await axios.post("http://localhost:8001/entities", { text });
  
  // Cache the result for 1 hour
  await setCache(cacheKey, res.data, 3600);
  return res.data;
}

async function getSentiment(text) {
  // Create cache key from text hash
  const textHash = crypto.createHash('md5').update(text).digest('hex');
  const cacheKey = `sentiment:${textHash}`;

  // Try to get from cache
  const cached = await getCache(cacheKey);
  if (cached) {
    console.log('✨ Using cached sentiment result');
    return cached;
  }

  // If not in cache, call API
  const res = await axios.post("http://localhost:8002/sentiment", { text });
  
  // Cache the result for 1 hour
  await setCache(cacheKey, res.data, 3600);
  return res.data;
}

// Main pipeline
async function processMentions() {
  const mentions = await Mention.find({});
  console.log(` Processing ${mentions.length} mentions...\n`);

  for (const mention of mentions) {
    const text = mention.text || mention.title || "";
    console.log(text);
    if (!text) continue;

    try {
      // Call entity recognizer API for the main post only
      const entityResult = await getEntities(text);
      const entities = entityResult.entities || [];

      // Call sentiment analyzer API for the main post
      const sentimentResult = await getSentiment(text);
      const sentiment = sentimentResult.sentiment || "neutral";
      const confidence = sentimentResult.confidence || 0.0;

      // If main post confidence is less than 0.85, delete the mention and skip further processing
      if (confidence < 0.85) {
        await Mention.deleteOne({ _id: mention._id });
        console.log(` Deleted mention (low confidence): ${mention.title?.slice(0, 50)}`);
        continue;
      }

      mention.sentiment = sentiment;
      mention.confidence = confidence;
      // Merge new recognized entities with existing, deduplicate
      const existingEntities = Array.isArray(mention.entities) ? mention.entities : [];
      const recognizedEntities = entities.map((e) => e.name);
      mention.entities = [...new Set([...existingEntities, ...recognizedEntities])];

      // Save new entities to Entity collection
      for (const e of entities) {
        const existing = await Entity.findOne({ name: e.name });
        if (!existing) {
          await Entity.create({
            name: e.name,
            type: e.type,
            score: e.score,
          });
        }
      }

      // Sentiment analysis for each comment (no entity recognition)
      if (Array.isArray(mention.comments)) {
        // Build a new array of comments with confidence >= 0.85
        const filteredComments = [];
        for (const comment of mention.comments) {
          if (!comment.text) continue;
          try {
            const commentSentimentResult = await getSentiment(comment.text);
            const commentSentiment = commentSentimentResult.sentiment || "neutral";
            const commentConfidence = commentSentimentResult.confidence || 0.0;
            if (commentConfidence >= 0.85) {
              comment.sentiment = commentSentiment;
              comment.confidence = commentConfidence;
              filteredComments.push(comment);
            } // else: do not include this comment
          } catch (err) {
            console.error(`❌ Error processing comment in mention: ${mention._id}`, err);
          }
        }
        mention.comments = filteredComments;
      }

      await mention.save();
      console.log(
        ` Updated: ${mention.title?.slice(0, 50)} | Sentiment: ${mention.sentiment} | Entities: ${mention.entities.join(", ")}`
      );
    } catch (err) {
      console.error(`❌ Error processing mention: ${mention._id}`, err);
    }
  }

  console.log("\n NLP Processing Complete!");
  mongoose.connection.close();
}

processMentions();
