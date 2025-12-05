import Fuse from 'fuse.js';
import Entity from '../models/Entity.js';
import { getCache, setCache } from '../config/redis.js';

class FuzzyMatcher {
  constructor() {
    this.fuse = null;
    this.entities = [];
    this.lastUpdateTime = null;
    this.isInitialized = false;
    // Lazy initialization - only initialize when first used, not on import
    // this.initializeMatcher();
  }

  async initializeMatcher() {
    try {
      // Check if we need to reinitialize
      const needsUpdate = await this.checkIfUpdateNeeded();
      if (!needsUpdate && this.isInitialized) {
        console.log('✅ Fuzzy matcher already initialized and up to date');
        return;
      }

      console.log('🔄 Initializing fuzzy matcher...');
      
      // Load entities from database with optimized query
      const startTime = Date.now();
      this.entities = await Entity.find({ 
        isActive: true,
        // Filter for travel-related entities only
        $or: [
          { type: 'destination' },
          { type: 'hotel' },
          { type: 'airline' },
          { type: 'cruise' },
          { type: 'activity' },
          { type: 'restaurant' },
          { type: 'attraction' }
        ]
      })
        .select('name aliases type category redditScore')
        .lean() // Use lean() for better performance
        .sort({ redditScore: -1, updatedAt: -1 }) // Sort by score and recency
        .limit(100); // Limit to 100 best entities for performance
      const dbTime = Date.now() - startTime;
      console.log(`📊 Database query took: ${dbTime}ms`);
      console.log(`📊 Loaded ${this.entities.length} travel entities (limited to 100 best)`);
      
      // If we don't have enough entities, load more with broader criteria
      if (this.entities.length < 50) {
        console.log('🔄 Loading additional entities with broader criteria...');
        const additionalStartTime = Date.now();
        const additionalEntities = await Entity.find({ 
          isActive: true,
          name: { $regex: /^(?!.*(?:para|que|asi|siento|oportunidad|completamente)).*$/i } // Exclude poor quality
        })
          .select('name aliases type category redditScore')
          .lean()
          .sort({ redditScore: -1, updatedAt: -1 })
          .limit(200);
        
        const additionalTime = Date.now() - additionalStartTime;
        console.log(`📊 Additional query took: ${additionalTime}ms`);
        console.log(`📊 Loaded ${additionalEntities.length} additional entities`);
        
        // Merge with existing entities, avoiding duplicates
        const existingNames = new Set(this.entities.map(e => e.name));
        const newEntities = additionalEntities.filter(e => !existingNames.has(e.name));
        this.entities = [...this.entities, ...newEntities];
        console.log(`📊 Total entities after merge: ${this.entities.length}`);
      }
      
      // Filter out low-quality entities
      this.entities = this.entities.filter(entity => {
        // Skip entities with very short names
        if (entity.name.length < 3) return false;
        
        // Skip entities with poor quality indicators
        if (entity.name.includes('para') || 
            entity.name.includes('que') || 
            entity.name.includes('asi') ||
            entity.name.includes('siento') ||
            entity.name.includes('oportunidad') ||
            entity.name.includes('completamente')) {
          return false;
        }
        
        return true;
      });
      
      console.log(`📊 Filtered to ${this.entities.length} quality entities`);
      
      // Configure Fuse.js for fuzzy matching
      const options = {
        keys: [
          { name: 'name', weight: 0.7 },
          { name: 'aliases', weight: 0.3 }
        ],
        threshold: 0.4, // Lower = more strict matching
        includeScore: true,
        includeMatches: true,
        minMatchCharLength: 3
      };

      const fuseStartTime = Date.now();
      this.fuse = new Fuse(this.entities, options);
      const fuseTime = Date.now() - fuseStartTime;
      this.lastUpdateTime = new Date();
      this.isInitialized = true;
      console.log(`✅ Fuzzy matcher initialized with ${this.entities.length} entities`);
      console.log(`📊 Fuse.js index creation took: ${fuseTime}ms`);
      console.log(`📊 Total initialization time: ${dbTime + fuseTime}ms`);
    } catch (error) {
      console.error('Error initializing fuzzy matcher:', error);
    }
  }

  // Check if update is needed
  async checkIfUpdateNeeded() {
    if (!this.isInitialized) return true;
    
    try {
      // Check if any entities were updated since last initialization
      const latestEntity = await Entity.findOne({ isActive: true })
        .sort({ updatedAt: -1 });
      
      if (!latestEntity) return false;
      
      return !this.lastUpdateTime || latestEntity.updatedAt > this.lastUpdateTime;
    } catch (error) {
      console.error('Error checking update status:', error);
      return true;
    }
  }

  async findBestMatch(entityName, threshold = 0.6) {
    // Check cache first
    const cacheKey = `fuzzy_match:${entityName}:${threshold}`;
    const cached = await getCache(cacheKey);
    if (cached) {
      // Verify the cached entity still exists in database
      const entityExists = await Entity.findOne({ 
        name: cached.entity.name, 
        isActive: true 
      });
      if (entityExists) {
        console.log('✨ Using cached fuzzy match result');
        return cached;
      } else {
        console.log('🗑️ Cached entity no longer exists, clearing cache');
        await setCache(cacheKey, null, 0); // Clear invalid cache
      }
    }

    if (!this.fuse) {
      await this.initializeMatcher();
    }

    // If no entities loaded, return null
    if (!this.entities || this.entities.length === 0) {
      console.log('❌ No entities loaded in fuzzy matcher');
      return null;
    }

    const results = this.fuse.search(entityName);
    
    if (results.length === 0) {
      return null;
    }

    const bestMatch = results[0];
    
    // Only return if similarity score is above threshold
    if (bestMatch.score <= threshold) {
      const result = {
        entity: bestMatch.item,
        confidence: 1 - bestMatch.score, // Convert to confidence score
        similarity: bestMatch.score
      };
      
      // Cache the result for 1 hour
      await setCache(cacheKey, result, 3600);
      return result;
    }

    return null;
  }

  async findMultipleMatches(entityName, limit = 5, threshold = 0.7) {
    if (!this.fuse) {
      await this.initializeMatcher();
    }

    const results = this.fuse.search(entityName);
    
    return results
      .filter(result => result.score <= threshold)
      .slice(0, limit)
      .map(result => ({
        entity: result.item,
        confidence: 1 - result.score,
        similarity: result.score
      }));
  }

  // Add alias to existing entity
  async addAlias(entityId, alias) {
    try {
      const entity = await Entity.findById(entityId);
      if (entity) {
        if (!entity.aliases) {
          entity.aliases = [];
        }
        if (!entity.aliases.includes(alias)) {
          entity.aliases.push(alias);
          await entity.save();
          
          // Incremental update instead of full reinitialize
          await this.incrementalUpdate();
          return true;
        }
      }
      return false;
    } catch (error) {
      console.error('Error adding alias:', error);
      return false;
    }
  }

  // Incremental update for better performance
  async incrementalUpdate() {
    try {
      if (!this.fuse || !this.isInitialized) {
        await this.initializeMatcher();
        return;
      }

      // Get only new/updated entities
      const newEntities = await Entity.find({
        isActive: true,
        updatedAt: { $gt: this.lastUpdateTime }
      });

      if (newEntities.length === 0) {
        console.log('✅ No new entities to update');
        return;
      }

      console.log(`🔄 Updating fuzzy matcher with ${newEntities.length} new entities...`);
      
      // Add new entities to existing list
      this.entities = [...this.entities, ...newEntities];
      
      // Recreate fuse index with updated entities
      const options = {
        keys: [
          { name: 'name', weight: 0.7 },
          { name: 'aliases', weight: 0.3 }
        ],
        threshold: 0.4,
        includeScore: true,
        includeMatches: true,
        minMatchCharLength: 3
      };

      this.fuse = new Fuse(this.entities, options);
      this.lastUpdateTime = new Date();
      
      console.log(`✅ Fuzzy matcher updated with ${this.entities.length} total entities`);
    } catch (error) {
      console.error('Error in incremental update:', error);
      // Fallback to full reinitialize
      await this.initializeMatcher();
    }
  }

  // Merge entities (when we find duplicates)
  async mergeEntities(primaryEntityId, secondaryEntityId) {
    try {
      const primary = await Entity.findById(primaryEntityId);
      const secondary = await Entity.findById(secondaryEntityId);
      
      if (!primary || !secondary) {
        throw new Error('One or both entities not found');
      }

      // Merge aliases
      const allAliases = [
        ...(primary.aliases || []),
        ...(secondary.aliases || []),
        secondary.name
      ];
      
      primary.aliases = [...new Set(allAliases)]; // Remove duplicates
      
      // Update any mentions that reference the secondary entity
      const Mention = (await import('../models/Mention.js')).default;
      await Mention.updateMany(
        { entity_id: secondaryEntityId },
        { entity_id: primaryEntityId }
      );

      // Delete secondary entity
      await Entity.findByIdAndDelete(secondaryEntityId);
      
      // Reinitialize matcher
      await this.initializeMatcher();
      
      return primary;
    } catch (error) {
      console.error('Error merging entities:', error);
      throw error;
    }
  }
}

export default new FuzzyMatcher();
