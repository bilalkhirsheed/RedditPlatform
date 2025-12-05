import mongoose from "mongoose";
import dotenv from "dotenv";
import Entity from "../models/Entity.js";
import searchService from "../services/searchService.js";

dotenv.config();

// MongoDB Connection
mongoose.connect("mongodb+srv://db_username_info:redditplatform@cluster0.rlcf0ld.mongodb.net/test?retryWrites=true&w=majority&appName=Cluster0", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

mongoose.connection.on('connected', () => {
  console.log("🚀 Connected to MongoDB");
});

mongoose.connection.on('error', (err) => {
  console.error("❌ MongoDB connection error:", err);
});

async function syncSearchIndex() {
  try {
    // Wait for MongoDB connection (with timeout)
    if (mongoose.connection.readyState === 0 || mongoose.connection.readyState === 2) {
      console.log("⏳ Waiting for MongoDB connection...");
      await new Promise((resolve, reject) => {
        // If already connected, resolve immediately
        if (mongoose.connection.readyState === 1) {
          return resolve();
        }
        
        const timeoutId = setTimeout(() => {
          if (mongoose.connection.readyState !== 1) {
            console.error("❌ MongoDB connection timeout");
            reject(new Error("MongoDB connection timeout"));
          }
        }, 10000);
        
        mongoose.connection.once('connected', () => {
          clearTimeout(timeoutId); // Clear timeout when connection succeeds
          resolve();
        });
        
        mongoose.connection.once('error', (err) => {
          clearTimeout(timeoutId);
          reject(err);
        });
      });
    }

    console.log("🔄 Starting Typesense search index sync...");
    
    // Verify .env variables are loaded
    if (!process.env.TYPESENSE_HOST || !process.env.TYPESENSE_API_KEY) {
      console.error("❌ Typesense environment variables not found!");
      console.error("   Please add to backend/.env file:");
      console.error("   TYPESENSE_HOST=epz9urc7t2g4sivap-1.a1.typesense.net");
      console.error("   TYPESENSE_PORT=443");
      console.error("   TYPESENSE_PROTOCOL=https");
      console.error("   TYPESENSE_API_KEY=your_admin_api_key");
      process.exit(1);
    }
    
    // Log Typesense configuration
    console.log("🔧 Typesense Configuration:");
    console.log(`   Host: ${process.env.TYPESENSE_HOST}`);
    console.log(`   Port: ${process.env.TYPESENSE_PORT || '443'}`);
    console.log(`   Protocol: ${process.env.TYPESENSE_PROTOCOL || 'https'}`);
    console.log(`   API Key: ${process.env.TYPESENSE_API_KEY ? '✅ Set (' + process.env.TYPESENSE_API_KEY.substring(0, 8) + '...)' : '❌ Not set'}`);
    
    // Test Typesense connection first
    console.log("\n🔍 Testing Typesense connection...");
    try {
      // Import typesenseClient directly for health check
      const { typesenseClient } = await import('../config/search.js');
      
      // Simple health check with timeout
      const healthCheck = await Promise.race([
        typesenseClient.collections().retrieve(),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Connection timeout after 10 seconds')), 10000))
      ]);
      console.log("✅ Typesense connection successful");
    } catch (connectionError) {
      console.error("❌ Typesense connection failed:", connectionError.message);
      console.error("   Check your .env file has correct credentials");
      console.error("   Host should be: epz9urc7t2g4sivap-1.a1.typesense.net");
      console.error("   Port should be: 443");
      console.error("   Protocol should be: https");
      return;
    }

    // Initialize collection if needed
    console.log("\n📦 Initializing Typesense collection...");
    const initialized = await searchService.initializeCollection();
    if (!initialized) {
      console.error("❌ Failed to initialize Typesense collection");
      return;
    }

    // Sync all entities
    console.log("\n🔄 Syncing entities to Typesense...");
    const synced = await searchService.syncAllEntities();

    console.log(`\n✅ Search index sync complete! Synced ${synced} entities.`);

  } catch (error) {
    console.error("❌ Error syncing search index:", error.message);
    console.error("   Full error:", error);
  } finally {
    mongoose.connection.close();
  }
}

// Always run when script is executed directly
syncSearchIndex().catch(err => {
  console.error("❌ Unhandled error:", err);
  process.exit(1);
});

export default syncSearchIndex;

