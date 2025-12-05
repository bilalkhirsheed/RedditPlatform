import mongoose from "mongoose";
import dotenv from "dotenv";
import Entity from "../models/Entity.js";
import Mention from "../models/Mention.js";
import Review from "../models/Review.js";

dotenv.config();

// MongoDB Connection
const connectDB = async () => {
  try {
    await mongoose.connect("mongodb+srv://db_username_info:redditplatform@cluster0.rlcf0ld.mongodb.net/test?retryWrites=true&w=majority&appName=Cluster0", {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("🚀 Connected to MongoDB");
  } catch (error) {
    console.error("❌ MongoDB connection error:", error);
    process.exit(1);
  }
};

async function generateReviewsForEntity(entity) {
  try {
    const entitySlug = entity.slug;
    const entityName = entity.name;

    // Find all mentions that mention this entity
    const mentions = await Mention.find({
      entities: entityName, // Entity name is in the entities array
      is_deleted: { $ne: true }, // Not deleted
    }).lean();

    console.log(`\n📝 Processing entity: ${entityName} (${entitySlug})`);
    console.log(`   Found ${mentions.length} mentions`);

    if (mentions.length === 0) {
      return { entitySlug, reviewsCreated: 0, reviewsSkipped: 0 };
    }

    let reviewsCreated = 0;
    let reviewsSkipped = 0;

    for (const mention of mentions) {
      try {
        // Check if review already exists
        const existingReview = await Review.findOne({
          entitySlug: entitySlug,
          mentionId: mention._id,
        });

        if (existingReview) {
          reviewsSkipped++;
          continue;
        }

        // Extract aspect from mention aspects or infer from text
        let aspect = null;
        if (mention.aspects && mention.aspects.length > 0) {
          aspect = mention.aspects[0]; // Use first aspect
        } else {
          // Simple aspect detection from text
          const text = (mention.text || mention.title || "").toLowerCase();
          if (text.includes("hotel") || text.includes("accommodation") || text.includes("room")) {
            aspect = "accommodation";
          } else if (text.includes("flight") || text.includes("airline") || text.includes("airport")) {
            aspect = "transportation";
          } else if (text.includes("food") || text.includes("restaurant") || text.includes("dining")) {
            aspect = "dining";
          } else if (text.includes("activity") || text.includes("tour") || text.includes("excursion")) {
            aspect = "activity";
          }
        }

        // Create review from mention
        const review = new Review({
          entitySlug: entitySlug,
          mentionId: mention._id,
          author: mention.author || "Anonymous",
          aspect: aspect,
          sentiment: mention.sentiment || "neutral",
          text: mention.text || mention.title || "",
          createdAt: mention.createdAt || new Date(),
        });

        await review.save();
        reviewsCreated++;

      } catch (reviewError) {
        console.error(`   ⚠️ Error creating review for mention ${mention.mentionId}:`, reviewError.message);
        reviewsSkipped++;
        continue;
      }
    }

    console.log(`   ✅ Created ${reviewsCreated} reviews, skipped ${reviewsSkipped} existing`);

    return { entitySlug, reviewsCreated, reviewsSkipped };

  } catch (error) {
    console.error(`❌ Error processing entity ${entity.name}:`, error.message);
    return { entitySlug: entity.slug, reviewsCreated: 0, reviewsSkipped: 0 };
  }
}

async function generateAllReviews() {
  try {
    await connectDB();

    console.log("🔄 Starting Review Generation Process...");
    console.log("   This will create Review documents from Mention documents for all entities\n");

    // Get all active entities
    const entities = await Entity.find({ isActive: true })
      .select("name slug")
      .lean();

    console.log(`📊 Found ${entities.length} active entities to process\n`);

    let totalReviewsCreated = 0;
    let totalReviewsSkipped = 0;
    let processedEntities = 0;

    // Process each entity
    for (const entity of entities) {
      processedEntities++;
      const result = await generateReviewsForEntity(entity);

      totalReviewsCreated += result.reviewsCreated;
      totalReviewsSkipped += result.reviewsSkipped;

      // Progress update every 10 entities
      if (processedEntities % 10 === 0) {
        console.log(`\n📊 Progress: ${processedEntities}/${entities.length} entities processed`);
        console.log(`   Total reviews created so far: ${totalReviewsCreated}`);
      }
    }

    console.log("\n" + "=".repeat(50));
    console.log("✅ Review Generation Complete!");
    console.log("=".repeat(50));
    console.log(`📊 Summary:`);
    console.log(`   Entities processed: ${processedEntities}`);
    console.log(`   Reviews created: ${totalReviewsCreated}`);
    console.log(`   Reviews skipped (already existed): ${totalReviewsSkipped}`);
    console.log(`   Total reviews in database: ${await Review.countDocuments()}`);

    // Show some statistics
    const reviewsByEntity = await Review.aggregate([
      { $group: { _id: "$entitySlug", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    console.log(`\n🏆 Top 10 entities by review count:`);
    reviewsByEntity.forEach((item, index) => {
      console.log(`   ${index + 1}. ${item._id}: ${item.count} reviews`);
    });

  } catch (error) {
    console.error("❌ Error in review generation:", error);
  } finally {
    await mongoose.connection.close();
    console.log("\n👋 Database connection closed");
  }
}

// Run if called directly
generateAllReviews().catch(console.error);

export default generateAllReviews;



