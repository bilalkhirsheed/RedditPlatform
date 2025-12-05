import mongoose from "mongoose";
import dotenv from "dotenv";
import { fileURLToPath } from 'url';
import path from 'path';
import axios from "axios";
import crypto from "crypto";
import Mention from "../models/Mention.js";
import Entity from "../models/Entity.js";
import { getCache, setCache } from "../config/redis.js";
import fuzzyMatcher from "./fuzzyMatcher.js";
import geoContext from "./geoContext.js";
import externalApis from "./externalApis.js";
import rankingEngine from "./rankingEngine.js";
import dataQualityService from "./dataQualityService.js";
import tagExtractor from "./tagExtractor.js";
import aliasGenerator from "./aliasGenerator.js";

// Load environment variables from repository root (ensure running from /backend/nlp works)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

// Helper to call FastAPI microservices with Redis caching
async function getEntities(text) {
  const textHash = crypto.createHash('md5').update(text).digest('hex');
  const cacheKey = `entities:${textHash}`;

  const cached = await getCache(cacheKey);
  if (cached) {
    console.log('✨ Using cached entities result');
    return cached;
  }

  const res = await axios.post("http://localhost:8001/entities", { text });
  await setCache(cacheKey, res.data, 3600);
  return res.data;
}

async function getSentiment(text) {
  const textHash = crypto.createHash('md5').update(text).digest('hex');
  const cacheKey = `sentiment:${textHash}`;

  const cached = await getCache(cacheKey);
  if (cached) {
    console.log('✨ Using cached sentiment result');
    return cached;
  }

  const res = await axios.post("http://localhost:8002/sentiment", { text });
  await setCache(cacheKey, res.data, 3600);
  return res.data;
}

// Enhanced entity processing with fuzzy matching and geo-context
async function processEntityWithEnhancements(entityName, context, mention) {
  try {
    // 1. Fuzzy matching to find existing entities
    const fuzzyMatch = await fuzzyMatcher.findBestMatch(entityName, 0.6);
    
    if (fuzzyMatch) {
      console.log(`🎯 Found fuzzy match: ${entityName} -> ${fuzzyMatch.entity.name} (${fuzzyMatch.confidence})`);
      
      // Update tags and aliases for existing entities if they're missing
      const needsTagUpdate = !fuzzyMatch.entity.tags || fuzzyMatch.entity.tags.length === 0;
      const needsAliasUpdate = !fuzzyMatch.entity.aliases || fuzzyMatch.entity.aliases.length === 0;
      
      if (needsTagUpdate || needsAliasUpdate) {
        console.log(`🏷️ Updating tags/aliases for existing entity: ${fuzzyMatch.entity.name}`);
        
        const updateData = {};
        
        if (needsTagUpdate) {
          const tags = await tagExtractor.extractTags(
            fuzzyMatch.entity.name,
            fuzzyMatch.entity.category || fuzzyMatch.entity.type,
            fuzzyMatch.entity.country,
            fuzzyMatch.entity.city,
            context
          );
          if (tags.length > 0) {
            updateData.tags = tags;
            console.log(`   ✅ Added ${tags.length} tags`);
          }
        }
        
        if (needsAliasUpdate) {
          const aliases = aliasGenerator.generateAliases(fuzzyMatch.entity.name, [fuzzyMatch]);
          const contextAliases = aliasGenerator.extractAliasesFromContext(fuzzyMatch.entity.name, context);
          const allAliases = [...new Set([...aliases, ...contextAliases])];
          
          if (allAliases.length > 0) {
            updateData.aliases = allAliases;
            console.log(`   ✅ Added ${allAliases.length} aliases`);
          }
        }
        
        if (Object.keys(updateData).length > 0) {
          updateData.updatedAt = new Date();
          await Entity.findByIdAndUpdate(fuzzyMatch.entity._id, updateData);
        }
      }
      
      // Update geo-context for existing entities if they don't have it
      if (!fuzzyMatch.entity.geo || !fuzzyMatch.entity.city || !fuzzyMatch.entity.coordinates) {
        console.log(`🔄 Updating geo-context for existing entity: ${fuzzyMatch.entity.name}`);
        
        // Airport code mapping for existing entities
        const airportCodes = {
          'AGT': 'Augusta, Georgia, USA',
          'MKE': 'Milwaukee, Wisconsin, USA',
          'SLC': 'Salt Lake City, Utah, USA',
          'JFK': 'New York, New York, USA',
          'LAX': 'Los Angeles, California, USA',
          'ORD': 'Chicago, Illinois, USA',
          'DFW': 'Dallas, Texas, USA',
          'DEN': 'Denver, Colorado, USA',
          'ATL': 'Atlanta, Georgia, USA',
          'MIA': 'Miami, Florida, USA',
          'SEA': 'Seattle, Washington, USA',
          'BOS': 'Boston, Massachusetts, USA',
          'PHX': 'Phoenix, Arizona, USA',
          'LAS': 'Las Vegas, Nevada, USA',
          'DTW': 'Detroit, Michigan, USA',
          'MSP': 'Minneapolis, Minnesota, USA',
          'CLT': 'Charlotte, North Carolina, USA',
          'PHL': 'Philadelphia, Pennsylvania, USA',
          'IAH': 'Houston, Texas, USA',
          'MCO': 'Orlando, Florida, USA',
          'EWR': 'Newark, New Jersey, USA',
          'LGA': 'New York, New York, USA',
          'BWI': 'Baltimore, Maryland, USA',
          'DCA': 'Washington, DC, USA',
          'IAD': 'Washington, DC, USA',
          'SAN': 'San Diego, California, USA',
          'PDX': 'Portland, Oregon, USA',
          'STL': 'St. Louis, Missouri, USA',
          'CVG': 'Cincinnati, Ohio, USA',
          'CLE': 'Cleveland, Ohio, USA',
          'PIT': 'Pittsburgh, Pennsylvania, USA',
          'BUF': 'Buffalo, New York, USA',
          'ROC': 'Rochester, New York, USA',
          'SYR': 'Syracuse, New York, USA',
          'ALB': 'Albany, New York, USA',
          'BDL': 'Hartford, Connecticut, USA',
          'PVD': 'Providence, Rhode Island, USA',
          'MHT': 'Manchester, New Hampshire, USA',
          'BGR': 'Bangor, Maine, USA',
          'BTV': 'Burlington, Vermont, USA'
        };
        
        let geoData = null;
        
        // Priority 1: Check if it's an airport code
        if (airportCodes[fuzzyMatch.entity.name]) {
          console.log(`✈️ Updating airport code: ${fuzzyMatch.entity.name}`);
          geoData = await geoContext.geocodeLocation(airportCodes[fuzzyMatch.entity.name]);
          if (geoData) {
            console.log(`✅ Airport code geocoded: ${fuzzyMatch.entity.name} -> ${geoData.formattedAddress}`);
          }
        }
        
        // Priority 2: Try direct geocoding of entity name
        if (!geoData) {
          console.log(`🎯 Trying direct geocoding: ${fuzzyMatch.entity.name}`);
          geoData = await geoContext.geocodeLocation(fuzzyMatch.entity.name);
          if (geoData) {
            console.log(`✅ Direct geocoding successful: ${fuzzyMatch.entity.name} -> ${geoData.formattedAddress}`);
          }
        }
        
        // Priority 3: Fallback to context extraction
        if (!geoData) {
          const locationContext = geoContext.extractLocationContextImproved(context);
          if (locationContext.length > 0) {
            const primaryLocation = locationContext[0];
            console.log(`📍 Trying context: ${primaryLocation.text}`);
            geoData = await geoContext.geocodeLocation(primaryLocation.text);
            if (geoData) {
              console.log(`✅ Context geocoding successful: ${primaryLocation.text} -> ${geoData.formattedAddress}`);
            }
          }
        }
        
        // Apply geo data if available
        if (geoData) {
          // Update tags with new location info
          const updatedTags = await tagExtractor.extractTags(
            fuzzyMatch.entity.name,
            fuzzyMatch.entity.category || fuzzyMatch.entity.type,
            geoData.country,
            geoData.city,
            context
          );
          
          // Merge with existing tags
          const existingTags = fuzzyMatch.entity.tags || [];
          const allTags = [...new Set([...existingTags, ...updatedTags])];
          
          await Entity.findByIdAndUpdate(fuzzyMatch.entity._id, {
            coordinates: geoData.coordinates,
            geo: geoData.formattedAddress,
            city: geoData.city || fuzzyMatch.entity.name,
            country: geoData.country || null,
            tags: allTags,
            updatedAt: new Date()
          });
          console.log(`✅ Updated geo-context and tags for ${fuzzyMatch.entity.name}`);
        } else if (airportCodes[fuzzyMatch.entity.name]) {
          // Fallback for airport codes
          const airportLocation = airportCodes[fuzzyMatch.entity.name];
          await Entity.findByIdAndUpdate(fuzzyMatch.entity._id, {
            geo: airportLocation,
            city: airportLocation.split(',')[0],
            country: airportLocation.split(',')[2]?.trim() || 'United States',
            updatedAt: new Date()
          });
          console.log(`✈️ Applied airport code fallback: ${fuzzyMatch.entity.name} -> ${airportLocation}`);
        } else {
          console.log(`⚠️ No geo data found for existing entity: ${fuzzyMatch.entity.name}`);
        }
      }
      
      return fuzzyMatch.entity;
    }

    // 2. Extract geo-context with improved extraction
    const locationContext = geoContext.extractLocationContextImproved(context);
    const isTravelRelated = geoContext.isTravelRelated(entityName, context);
    const category = geoContext.categorizeEntity(entityName, context);

    // 3. Enhanced filtering for better entity quality
    const nonTravelPatterns = [
      // Tech/Social Media
      'YouTube', 'Reddit', 'Apple', 'TikTok', 'Facebook', 'Instagram', 'Twitter', 'LinkedIn', 
      'Snapchat', 'WhatsApp', 'Telegram', 'Discord', 'Zoom', 'Skype', 'Spotify', 'Netflix', 
      'Amazon', 'Google', 'Microsoft', 'Meta', 'Gen Z', 'Millennial', 'Boomer', 'Gen X',
      // Entertainment/Non-travel
      'Tape Face', 'AGT', 'America\'s Got Talent', 'show', 'performance', 'act', 'entertainment',
      // Common words
      'experience', 'helpful', 'seems', 'me', 'so', 'the', 'and', 'or', 'but', 'for', 'with', 
      'from', 'to', 'in', 'at', 'on', 'by', 'of', 'is', 'are', 'was', 'were', 'be', 'been', 
      'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'can', 
      'may', 'might', 'must', 'shall'
    ];
    
    const isNonTravelEntity = nonTravelPatterns.some(pattern => 
      entityName.toLowerCase().includes(pattern.toLowerCase())
    );
    
    // Airport code mapping for better recognition
    const airportCodes = {
      'AGT': 'Augusta, Georgia, USA',
      'MKE': 'Milwaukee, Wisconsin, USA',
      'SLC': 'Salt Lake City, Utah, USA',
      'JFK': 'New York, New York, USA',
      'LAX': 'Los Angeles, California, USA',
      'ORD': 'Chicago, Illinois, USA',
      'DFW': 'Dallas, Texas, USA',
      'DEN': 'Denver, Colorado, USA',
      'ATL': 'Atlanta, Georgia, USA',
      'MIA': 'Miami, Florida, USA',
      'SEA': 'Seattle, Washington, USA',
      'BOS': 'Boston, Massachusetts, USA',
      'PHX': 'Phoenix, Arizona, USA',
      'LAS': 'Las Vegas, Nevada, USA',
      'DTW': 'Detroit, Michigan, USA',
      'MSP': 'Minneapolis, Minnesota, USA',
      'CLT': 'Charlotte, North Carolina, USA',
      'PHL': 'Philadelphia, Pennsylvania, USA',
      'IAH': 'Houston, Texas, USA',
      'MCO': 'Orlando, Florida, USA',
      'EWR': 'Newark, New Jersey, USA',
      'LGA': 'New York, New York, USA',
      'BWI': 'Baltimore, Maryland, USA',
      'DCA': 'Washington, DC, USA',
      'IAD': 'Washington, DC, USA',
      'SAN': 'San Diego, California, USA',
      'PDX': 'Portland, Oregon, USA',
      'STL': 'St. Louis, Missouri, USA',
      'CVG': 'Cincinnati, Ohio, USA',
      'CLE': 'Cleveland, Ohio, USA',
      'PIT': 'Pittsburgh, Pennsylvania, USA',
      'BUF': 'Buffalo, New York, USA',
      'ROC': 'Rochester, New York, USA',
      'SYR': 'Syracuse, New York, USA',
      'ALB': 'Albany, New York, USA',
      'BDL': 'Hartford, Connecticut, USA',
      'PVD': 'Providence, Rhode Island, USA',
      'MHT': 'Manchester, New Hampshire, USA',
      'BGR': 'Bangor, Maine, USA',
      'BTV': 'Burlington, Vermont, USA'
    };
    
    // Check if it's an airport code first
    if (airportCodes[entityName]) {
      console.log(`✈️ Airport code detected: ${entityName} -> ${airportCodes[entityName]}`);
      // Don't skip airport codes, they are valid travel entities
    } else if (entityName.length < 3 || 
        entityName.includes('para') || 
        entityName.includes('que') || 
        entityName.includes('asi') ||
        entityName.includes('siento') ||
        entityName.includes('oportunidad') ||
        entityName.includes('completamente') ||
        entityName.includes('duas pessoas') ||
        entityName.includes('eu e mais') ||
        entityName.includes('dia de viagem') ||
        entityName.includes('Cada') ||
        entityName.includes('Uma') ||
        entityName.includes('corrida') ||
        entityName.includes('digo de verifica') ||
        entityName.includes('Yamaha') ||
        entityName.includes('Silent Brass') ||
        entityName.includes('System for') ||
        entityName.includes('Euphonium') ||
        entityName.includes('el impacto de las comidas') ||
        entityName.includes('bebidas virales') ||
        entityName.includes('No te va') ||
        entityName.includes('tus respuestas') ||
        entityName.includes('com ela que est') ||
        isNonTravelEntity ||
        // Filter out non-travel entities
        !isTravelRelated) {
      console.log(`❌ Skipping poor/non-travel entity: ${entityName}`);
      return null;
    }

    // 4. Check if entity already exists (by name or slug)
    const existingEntity = await Entity.findOne({ 
      $or: [
        { name: entityName },
        { slug: entityName.toLowerCase().replace(/\s+/g, '-') }
      ]
    });
    
    if (existingEntity) {
      console.log(`✅ Entity already exists: ${entityName}`);
      
      // Check if existing entity meets minimum mention requirements
      const mentionCount = await Mention.countDocuments({
        entities: entityName,
        is_deleted: { $ne: true }
      });
      
      if (mentionCount < 10) {
        console.log(`❌ Existing entity ${entityName} has only ${mentionCount} mentions (minimum 10 required) - DELETING`);
        await Entity.findByIdAndDelete(existingEntity._id);
        return null; // Don't return the entity
      }
      
      return existingEntity;
    }

    // 5. Check minimum mention requirements before creating new entity
    const mentionCount = await Mention.countDocuments({
      entities: entityName,
      is_deleted: { $ne: true }
    });
    
    if (mentionCount < 10) {
      console.log(`❌ Skipping entity ${entityName} - only ${mentionCount} mentions (minimum 10 required)`);
      return null;
    }
    
    console.log(`✅ Entity ${entityName} has ${mentionCount} mentions - meets minimum requirement`);

    // 6. Extract tags and aliases before creating entity
    const tags = await tagExtractor.extractTags(
      entityName,
      category,
      null, // country will be set after geocoding
      null, // city will be set after geocoding
      context
    );
    
    // Generate aliases from fuzzy matches and context
    const aliases = aliasGenerator.generateAliases(entityName, []);
    const contextAliases = aliasGenerator.extractAliasesFromContext(entityName, context);
    const allAliases = [...new Set([...aliases, ...contextAliases])];

    // 7. Create new entity with enhanced data
    const newEntity = new Entity({
      name: entityName,
      type: category,
      category: category,
      confidence: 0.8,
      isActive: isTravelRelated,
      tags: tags.length > 0 ? tags : [],
      aliases: allAliases.length > 0 ? allAliases : []
    });

    // 5. Enhanced geo data processing with airport code priority
    let geoData = null;
    
    // Priority 1: Check if it's an airport code
    if (airportCodes[entityName]) {
      console.log(`✈️ Processing airport code: ${entityName}`);
      geoData = await geoContext.geocodeLocation(airportCodes[entityName]);
      if (geoData) {
        console.log(`✅ Airport code geocoded: ${entityName} -> ${geoData.formattedAddress}`);
      }
    }
    
    // Priority 2: Try direct geocoding of entity name
    if (!geoData) {
      console.log(`🎯 Trying direct geocoding of entity name: ${entityName}`);
      geoData = await geoContext.geocodeLocation(entityName);
      if (geoData) {
        console.log(`✅ Direct geocoding successful: ${entityName} -> ${geoData.formattedAddress}`);
      }
    }
    
    // Priority 3: Use location context from mentions
    if (!geoData && locationContext.length > 0) {
      const primaryLocation = locationContext[0];
      console.log(`📍 Trying location context: ${primaryLocation.text}`);
      geoData = await geoContext.geocodeLocation(primaryLocation.text);
      if (geoData) {
        console.log(`✅ Context geocoding successful: ${primaryLocation.text} -> ${geoData.formattedAddress}`);
      }
    }
    
    // Apply geo data if available
    if (geoData) {
      newEntity.coordinates = geoData.coordinates;
      newEntity.geo = geoData.formattedAddress;
      newEntity.city = geoData.city || entityName;
      newEntity.country = geoData.country || null;
      console.log(`🗺️ Applied geo data: ${entityName} -> ${geoData.formattedAddress}`);
      
      // Update tags with location info now that we have country/city
      if (geoData.country || geoData.city) {
        const enrichedTags = await tagExtractor.extractTags(
          entityName,
          category,
          geoData.country,
          geoData.city,
          context
        );
        // Merge new location-based tags with existing tags
        newEntity.tags = [...new Set([...newEntity.tags, ...enrichedTags])];
        console.log(`🏷️ Enriched tags with location data: ${enrichedTags.length} new tags`);
      }
    } else {
      console.log(`⚠️ No geo data found for: ${entityName}`);
      // For airport codes, still set basic info even if geocoding fails
      if (airportCodes[entityName]) {
        const airportLocation = airportCodes[entityName];
        newEntity.geo = airportLocation;
        newEntity.city = airportLocation.split(',')[0];
        newEntity.country = airportLocation.split(',')[2]?.trim() || 'United States';
        console.log(`✈️ Applied airport code fallback: ${entityName} -> ${airportLocation}`);
      }
    }

    // 5. Cross-reference with external APIs
    if (isTravelRelated) {
      const externalData = await externalApis.crossReferenceEntity(
        entityName, 
        category, 
        newEntity.coordinates
      );

      if (externalData.googlePlaces) {
        newEntity.externalIds.googlePlaces = externalData.googlePlaces.placeId;
        newEntity.confidence = Math.max(newEntity.confidence, externalData.confidence);
      }

      if (externalData.bookingCom) {
        newEntity.externalIds.bookingCom = externalData.bookingCom.hotelId;
      }
    }

    try {
      await newEntity.save();
      console.log(`✅ Created new entity: ${entityName} (${category})`);
      return newEntity;
    } catch (error) {
      if (error.code === 11000) {
        // Duplicate key error - entity already exists
        console.log(`⚠️ Entity already exists (duplicate key): ${entityName}`);
        const existingEntity = await Entity.findOne({ name: entityName });
        return existingEntity;
      } else {
        console.error(`❌ Error creating entity ${entityName}:`, error.message);
        return null;
      }
    }

  } catch (error) {
    console.error(`❌ Error processing entity ${entityName}:`, error);
    return null;
  }
}

// Enhanced mention processing
async function processMentionWithEnhancements(mention) {
  const text = mention.text || mention.title || "";
  if (!text) return;

  try {
    // 1. Basic entity recognition
    const entityResult = await getEntities(text);
    const entities = entityResult.entities || [];

    // 2. Sentiment analysis
    const sentimentResult = await getSentiment(text);
    const sentiment = sentimentResult.sentiment || "neutral";
    const confidence = sentimentResult.confidence || 0.0;

    // Skip if confidence too low
    if (confidence < 0.85) {
      await Mention.deleteOne({ _id: mention._id });
      console.log(`❌ Deleted mention (low confidence): ${mention.title?.slice(0, 50)}`);
      return;
    }

    // 3. Process each recognized entity with enhancements
    const processedEntities = [];
    for (const entity of entities) {
      const enhancedEntity = await processEntityWithEnhancements(
        entity.name, 
        text, 
        mention
      );
      
      if (enhancedEntity) {
        processedEntities.push(enhancedEntity.name);
        console.log(`🔗 Linking entity "${enhancedEntity.name}" to mention`);
        
        // Ensure entity is marked active so ranking picks it up
        try {
          if (!enhancedEntity.isActive) {
            await Entity.findByIdAndUpdate(enhancedEntity._id, { isActive: true });
            console.log(`🔁 Activated entity for ranking: ${enhancedEntity.name}`);
          }
        } catch (err) {
          console.error(`❌ Failed to activate entity ${enhancedEntity.name}:`, err.message);
        }
      }
    }

    // 4. Update mention with processed data
    mention.sentiment = sentiment;
    mention.confidence = confidence;
    mention.entities = [...new Set([...mention.entities, ...processedEntities])];

    console.log(`📝 Updated mention with ${processedEntities.length} entities: ${processedEntities.join(", ")}`);

    await mention.save();
    console.log(`✅ Updated mention: ${mention.title?.slice(0, 50)} | Entities: ${processedEntities.join(", ")}`);

  } catch (error) {
    console.error(`❌ Error processing mention ${mention._id}:`, error);
  }
}

// Main enhanced pipeline
export async function runEnhancedPipeline(options = {}) {
  const { limit = null, skipConnectionCheck = false, closeConnection = false } = options;
  
  try {
    // Only connect if not already connected (for direct execution)
    if (!skipConnectionCheck && mongoose.connection.readyState === 0) {
      await mongoose.connect("mongodb+srv://db_username_info:redditplatform@cluster0.rlcf0ld.mongodb.net/test?retryWrites=true&w=majority&appName=Cluster0", {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
      console.log("🚀 Connected to MongoDB for Enhanced Pipeline");
    }

    console.log("🚀 Starting Enhanced NLP Pipeline...");

    // 1. Process mentions in batches to avoid memory issues
    const BATCH_SIZE = 1000; // Process 1000 mentions at a time
    let processed = 0;
    let totalProcessed = 0;
    let skip = 0;
    let hasMore = true;
    const maxToProcess = limit && limit > 0 ? limit : null;

    if (maxToProcess) {
      console.log(`📊 Processing up to ${maxToProcess} mentions in batches of ${BATCH_SIZE}...`);
    } else {
      console.log(`📊 Processing ALL mentions in database (batches of ${BATCH_SIZE})...`);
    }

    // 2. Process mentions in batches with progress tracking
    while (hasMore) {
      // Build query with batch size and sorting
      let batchQuery = Mention.find({})
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(BATCH_SIZE)
        .allowDiskUse(true); // Allow MongoDB to use disk for sorting if needed

      const mentions = await batchQuery;

      if (mentions.length === 0) {
        hasMore = false;
        break;
      }

      console.log(`📦 Processing batch: ${skip + 1} to ${skip + mentions.length} mentions...`);

      // Process each mention in the current batch
      for (const mention of mentions) {
        await processMentionWithEnhancements(mention);
        processed++;
        totalProcessed++;

        // Check if we've reached the limit
        if (maxToProcess && totalProcessed >= maxToProcess) {
          hasMore = false;
          break;
        }

        // Progress update every 50 mentions
        if (processed % 50 === 0) {
          console.log(`⏳ Processed ${totalProcessed} mentions...`);
        }
      }

      // If we processed less than batch size, we're done
      if (mentions.length < BATCH_SIZE) {
        hasMore = false;
      }

      // Update skip for next batch
      skip += mentions.length;

      // If we've reached the limit, stop
      if (maxToProcess && totalProcessed >= maxToProcess) {
        hasMore = false;
      }
    }

    console.log(`📊 Total processed: ${totalProcessed} mentions`);

    // 3. Run data quality rules (can be skipped in quick/test runs by setting SKIP_DATA_QUALITY=true)
    if (process.env.SKIP_DATA_QUALITY === 'true') {
      console.log("🔧 Skipping data quality rules (SKIP_DATA_QUALITY=true)");
    } else {
      console.log("🔧 Running data quality rules...");
      const dataQualityResults = await dataQualityService.runDataQualityRules();
    }
    
    // 4. Calculate rankings for all entities
    console.log("📈 Calculating entity rankings...");
    const rankingResults = await rankingEngine.updateAllScores();
    
    console.log(`✅ Rankings updated for ${rankingResults.length} entities`);

    // 5. Generate summary report
    const topRankedEntities = await rankingEngine.getTopEntities(null, 10);
    console.log("\n🏆 Top 10 Entities by Reddit Score:");
    topRankedEntities.forEach((entity, index) => {
      console.log(`${index + 1}. ${entity.name} - Score: ${entity.redditScore.toFixed(2)} (${entity.mentionCount} mentions)`);
    });

    console.log("\n✅ Enhanced NLP Pipeline Complete!");
    
    return {
      processed,
      entitiesUpdated: rankingResults.length,
      topEntities: topRankedEntities
    };
    
  } catch (error) {
    console.error("❌ Pipeline error:", error);
    throw error;
  } finally {
    // Only close connection if explicitly requested (not when called from scheduler)
    if (closeConnection && mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
    }
  }
}

// Run the enhanced pipeline if called directly
if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.includes('enhancedPipeline')) {
  runEnhancedPipeline({ closeConnection: true });
}
