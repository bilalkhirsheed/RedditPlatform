import Entity from '../models/Entity.js';
import Mention from '../models/Mention.js';

class RankingEngine {
  constructor() {
    this.recencyWindow = 18; // months
    // Permanent rules for current dataset - 1 mention and 1 unique user is enough
    this.minMentions = 1;
    this.minUniqueUsers = 1; // minimum unique users
    this.karmaThreshold = 5; // minimum karma for user credibility
    this.confidenceThreshold = 0.85; // minimum confidence for mentions
  }

  // Main ranking algorithm as specified in requirements
  calculateRedditScore(entityId) {
    return this.calculateEntityScore(entityId);
  }

  async calculateEntityScore(entityId) {
    try {
      const entity = await Entity.findById(entityId);
      if (!entity) {
        throw new Error('Entity not found');
      }

      // Get all mentions for this entity with data quality filters
      const mentions = await Mention.find({
        entities: entity.name,
        is_deleted: { $ne: true }, // Allow undefined or false
        createdAt: { $gte: this.getRecencyCutoff() },
        confidence: { $gte: this.confidenceThreshold }
      });

      const uniqueUsers = new Set(mentions.map(m => m.author)).size;

      // Persist counts even if below thresholds so entities show mentionCount/uniqueUsers in DB
      await Entity.findByIdAndUpdate(entityId, {
        mentionCount: mentions.length,
        uniqueUsers: uniqueUsers,
        lastMention: this.getLatestMentionDate(mentions),
        updatedAt: new Date()
      });

      if (mentions.length < this.minMentions) {
        console.log(`❌ Entity ${entity.name}: Only ${mentions.length} mentions (need ${this.minMentions})`);
        return {
          redditScore: 0,
          mentionCount: mentions.length,
          uniqueUsers: uniqueUsers,
          reason: 'Insufficient mentions'
        };
      }

      if (uniqueUsers < this.minUniqueUsers) {
        console.log(`❌ Entity ${entity.name}: Only ${uniqueUsers} unique users (need ${this.minUniqueUsers})`);
        return {
          redditScore: 0,
          mentionCount: mentions.length,
          uniqueUsers: uniqueUsers,
          reason: 'Insufficient unique users'
        };
      }

      // Calculate score components
      const upvotes = mentions.reduce((sum, mention) => sum + (mention.upvotes || 0), 0);
      const sentimentValue = this.calculateSentimentValue(mentions);
      const recencyDecay = this.calculateRecencyDecay(mentions);
      const tagMatchBonus = this.calculateTagMatchBonus(entity, mentions);

      // Core ranking formula
      const score = Math.log1p(upvotes) +
                   (0.6 * uniqueUsers) +
                   (0.4 * recencyDecay) +
                   (0.3 * sentimentValue) +
                   (0.2 * tagMatchBonus);

      // Normalize to 0-100 Reddit Score
      const normalizedScore = Math.min(100, Math.max(0, score * 2));

      // Anti-gaming checks
      const antiGamingScore = this.applyAntiGamingRules(mentions, normalizedScore);

      // Update entity with new score
      await Entity.findByIdAndUpdate(entityId, {
        redditScore: antiGamingScore,
        mentionCount: mentions.length,
        uniqueUsers: uniqueUsers,
        lastMention: this.getLatestMentionDate(mentions),
        updatedAt: new Date()
      });

      return {
        redditScore: antiGamingScore,
        mentionCount: mentions.length,
        uniqueUsers: uniqueUsers,
        upvotes: upvotes,
        sentimentValue: sentimentValue,
        recencyDecay: recencyDecay,
        tagMatchBonus: tagMatchBonus,
        antiGamingApplied: antiGamingScore !== normalizedScore
      };

    } catch (error) {
      console.error('Error calculating entity score:', error);
      throw error;
    }
  }

  // Calculate sentiment value component
  calculateSentimentValue(mentions) {
    const sentimentWeights = {
      positive: 1.0,
      neutral: 0.5,
      negative: -0.3
    };

    let totalSentiment = 0;
    let totalWeight = 0;

    mentions.forEach(mention => {
      const weight = sentimentWeights[mention.sentiment] || 0.5;
      const confidence = mention.confidence || 0.5;
      
      totalSentiment += weight * confidence;
      totalWeight += confidence;
    });

    return totalWeight > 0 ? totalSentiment / totalWeight : 0;
  }

  // Calculate recency decay component
  calculateRecencyDecay(mentions) {
    const now = new Date();
    const cutoffDate = this.getRecencyCutoff();
    
    let weightedScore = 0;
    let totalWeight = 0;

    mentions.forEach(mention => {
      const daysSinceMention = (now - mention.createdAt) / (1000 * 60 * 60 * 24);
      const recencyWeight = Math.exp(-daysSinceMention / 30); // 30-day half-life
      
      weightedScore += (mention.upvotes || 0) * recencyWeight;
      totalWeight += recencyWeight;
    });

    return totalWeight > 0 ? weightedScore / totalWeight : 0;
  }

  // Calculate tag match bonus
  calculateTagMatchBonus(entity, mentions) {
    if (!entity.tags || entity.tags.length === 0) {
      return 0;
    }

    const travelTags = ['luxury', 'budget', 'family', 'solo', 'business', 'romantic'];
    const matchingTags = entity.tags.filter(tag => travelTags.includes(tag));
    
    return matchingTags.length * 0.1; // 0.1 bonus per matching tag
  }

  // Apply anti-gaming rules
  applyAntiGamingRules(mentions, score) {
    // Burst detection - check for suspicious activity patterns
    const burstScore = this.detectBurstActivity(mentions);
    if (burstScore > 0.8) {
      return score * 0.5; // Reduce score by 50% for burst activity
    }

    // Karma threshold check
    const lowKarmaUsers = mentions.filter(m => 
      this.getUserKarma(m.author) < this.karmaThreshold
    ).length;
    
    const lowKarmaRatio = lowKarmaUsers / mentions.length;
    if (lowKarmaRatio > 0.7) {
      return score * 0.3; // Reduce score by 70% for too many low-karma users
    }

    return score;
  }

  // Detect burst activity (suspicious patterns)
  detectBurstActivity(mentions) {
    if (mentions.length < 5) return 0;

    // Group mentions by hour
    const hourlyGroups = {};
    mentions.forEach(mention => {
      const hour = new Date(mention.createdAt).getHours();
      hourlyGroups[hour] = (hourlyGroups[hour] || 0) + 1;
    });

    // Calculate variance in hourly distribution
    const hours = Object.keys(hourlyGroups).length;
    const avgPerHour = mentions.length / hours;
    const variance = Object.values(hourlyGroups).reduce((sum, count) => {
      return sum + Math.pow(count - avgPerHour, 2);
    }, 0) / hours;

    // High variance indicates burst activity
    return Math.min(1, variance / (avgPerHour * 2));
  }

  // Get user karma (placeholder - would need Reddit API integration)
  getUserKarma(username) {
    // This would typically fetch from Reddit API
    // For now, return a random value for demonstration
    return Math.floor(Math.random() * 1000);
  }

  // Get recency cutoff date
  getRecencyCutoff() {
    const now = new Date();
    const cutoffDate = new Date(now.getFullYear(), now.getMonth() - this.recencyWindow, now.getDate());
    return cutoffDate;
  }

  // Get latest mention date
  getLatestMentionDate(mentions) {
    if (mentions.length === 0) return null;
    return new Date(Math.max(...mentions.map(m => new Date(m.createdAt))));
  }

  // Update all entity scores
  async updateAllScores() {
    try {
      const entities = await Entity.find({ isActive: true });
      console.log(`Updating scores for ${entities.length} entities...`);

      const results = [];
      for (const entity of entities) {
        try {
          const result = await this.calculateEntityScore(entity._id);
          results.push({
            entityId: entity._id,
            entityName: entity.name,
            ...result
          });
        } catch (error) {
          console.error(`Error updating score for entity ${entity.name}:`, error);
        }
      }

      console.log(`Updated scores for ${results.length} entities`);
      return results;
    } catch (error) {
      console.error('Error updating all scores:', error);
      throw error;
    }
  }

  // Get top entities by category
  async getTopEntities(category = null, limit = 50) {
    const query = { isActive: true };
    if (category) {
      query.category = category;
    }

    return await Entity.find(query)
      .sort({ redditScore: -1 })
      .limit(limit)
      .select('name slug redditScore mentionCount uniqueUsers category tags');
  }

  // Get trending entities (recent high scores)
  async getTrendingEntities(days = 7, limit = 20) {
    const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    
    return await Entity.find({
      isActive: true,
      lastMention: { $gte: cutoffDate },
      redditScore: { $gte: 50 }
    })
    .sort({ redditScore: -1 })
    .limit(limit)
    .select('name slug redditScore mentionCount lastMention category');
  }
}

export default new RankingEngine();
