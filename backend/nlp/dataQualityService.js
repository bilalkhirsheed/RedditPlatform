import Entity from '../models/Entity.js';
import Mention from '../models/Mention.js';

class DataQualityService {
  constructor() {
    // Updated rules - minimum 10 mentions per entity
    this.minUniqueMentions = 10;
    this.confidenceThreshold = 0.85;
    this.recencyWindow = 18; // months
  }

  // Rule 1: Minimum 10 mentions per entity
  async enforceMinimumMentions() {
    console.log('🔍 Enforcing minimum 10 mentions rule...');
    
    try {
      const entities = await Entity.find({ isActive: true });
      let removedCount = 0;

      for (const entity of entities) {
        // Count total mentions for this entity (not just unique users)
        const mentionCount = await Mention.countDocuments({
          entities: entity.name,
          is_deleted: { $ne: true }
        });

        if (mentionCount < this.minUniqueMentions) {
          console.log(`❌ DELETING entity ${entity.name}: Only ${mentionCount} mentions (need ${this.minUniqueMentions})`);
          
          // DELETE the entity completely from database
          await Entity.findByIdAndDelete(entity._id);
          
          removedCount++;
        } else {
          console.log(`✅ Entity ${entity.name} has ${mentionCount} mentions - meets requirement`);
        }
      }

      console.log(`✅ DELETED ${removedCount} entities with insufficient mentions`);
      return removedCount;

    } catch (error) {
      console.error('Error enforcing minimum mentions:', error);
      return 0;
    }
  }

  // Rule 2: Deleted content removal (nightly job)
  async removeDeletedContent() {
    console.log('🗑️ Removing deleted content...');
    
    try {
      // Mark mentions as deleted if they have low confidence
      const lowConfidenceMentions = await Mention.find({
        confidence: { $lt: this.confidenceThreshold },
        is_deleted: false
      });

      let deletedCount = 0;
      for (const mention of lowConfidenceMentions) {
        await Mention.findByIdAndUpdate(mention._id, { 
          is_deleted: true,
          deleted_reason: 'Low confidence score'
        });
        deletedCount++;
      }

      // Remove mentions older than recency window
      const oldMentions = await Mention.find({
        createdAt: { $lt: this.getRecencyCutoff() },
        is_deleted: false
      });

      for (const mention of oldMentions) {
        await Mention.findByIdAndUpdate(mention._id, { 
          is_deleted: true,
          deleted_reason: 'Outside recency window'
        });
        deletedCount++;
      }

      console.log(`✅ Marked ${deletedCount} mentions as deleted`);
      return deletedCount;

    } catch (error) {
      console.error('Error removing deleted content:', error);
      return 0;
    }
  }

  // Rule 3: Confidence scoring for ambiguous matches
  async improveEntityConfidence() {
    console.log('🎯 Improving entity confidence scoring...');
    
    try {
      const entities = await Entity.find({ isActive: true });
      let improvedCount = 0;

      for (const entity of entities) {
        // Get all mentions for this entity
        const mentions = await Mention.find({
          entities: entity.name,
          is_deleted: false
        });

        if (mentions.length === 0) continue;

        // Calculate confidence based on multiple factors
        const confidence = this.calculateEntityConfidence(entity, mentions);

        // Update entity confidence
        await Entity.findByIdAndUpdate(entity._id, { 
          confidence: confidence,
          updatedAt: new Date()
        });

        if (confidence > entity.confidence) {
          improvedCount++;
        }
      }

      console.log(`✅ Improved confidence for ${improvedCount} entities`);
      return improvedCount;

    } catch (error) {
      console.error('Error improving entity confidence:', error);
      return 0;
    }
  }

  // Calculate entity confidence based on multiple factors
  calculateEntityConfidence(entity, mentions) {
    let confidence = 0;

    // Factor 1: Number of mentions (0-0.3)
    const mentionCount = mentions.length;
    const mentionScore = Math.min(0.3, mentionCount / 50);
    confidence += mentionScore;

    // Factor 2: Unique users (0-0.2)
    const uniqueUsers = new Set(mentions.map(m => m.author)).size;
    const userScore = Math.min(0.2, uniqueUsers / 20);
    confidence += userScore;

    // Factor 3: Sentiment consistency (0-0.2)
    const sentimentConsistency = this.calculateSentimentConsistency(mentions);
    confidence += sentimentConsistency * 0.2;

    // Factor 4: Geographic consistency (0-0.1)
    const geoConsistency = this.calculateGeoConsistency(mentions);
    confidence += geoConsistency * 0.1;

    // Factor 5: External validation (0-0.2)
    const externalValidation = this.calculateExternalValidation(entity);
    confidence += externalValidation * 0.2;

    return Math.min(1.0, confidence);
  }

  // Calculate sentiment consistency
  calculateSentimentConsistency(mentions) {
    const sentiments = mentions.map(m => m.sentiment);
    const positiveCount = sentiments.filter(s => s === 'positive').length;
    const negativeCount = sentiments.filter(s => s === 'negative').length;
    const neutralCount = sentiments.filter(s => s === 'neutral').length;

    const total = sentiments.length;
    if (total === 0) return 0;

    // Higher consistency = more similar sentiments
    const maxSentiment = Math.max(positiveCount, negativeCount, neutralCount);
    return maxSentiment / total;
  }

  // Calculate geographic consistency
  calculateGeoConsistency(mentions) {
    // This would check if mentions are from similar geographic locations
    // For now, return a default value
    return 0.5;
  }

  // Calculate external validation score
  calculateExternalValidation(entity) {
    let score = 0;

    // Google Places validation
    if (entity.externalIds?.googlePlaces) {
      score += 0.5;
    }

    // Booking.com validation
    if (entity.externalIds?.bookingCom) {
      score += 0.3;
    }

    // Geographic coordinates
    if (entity.coordinates?.lat && entity.coordinates?.lng) {
      score += 0.2;
    }

    return Math.min(1.0, score);
  }

  // Get recency cutoff date
  getRecencyCutoff() {
    const now = new Date();
    const cutoffDate = new Date(now.getFullYear(), now.getMonth() - this.recencyWindow, now.getDate());
    return cutoffDate;
  }

  // Run all data quality rules
  async runDataQualityRules() {
    console.log('🔧 Running data quality rules...\n');

    try {
      // Rule 1: Minimum mentions
      const removedEntities = await this.enforceMinimumMentions();
      
      // Rule 2: Deleted content
      const deletedMentions = await this.removeDeletedContent();
      
      // Rule 3: Confidence scoring
      const improvedEntities = await this.improveEntityConfidence();

      console.log('\n📊 Data Quality Summary:');
      console.log(`✅ Removed ${removedEntities} entities with insufficient mentions`);
      console.log(`✅ Marked ${deletedMentions} mentions as deleted`);
      console.log(`✅ Improved confidence for ${improvedEntities} entities`);

      return {
        removedEntities,
        deletedMentions,
        improvedEntities
      };

    } catch (error) {
      console.error('Error running data quality rules:', error);
      return null;
    }
  }

  // Clean up inactive entities
  async cleanupInactiveEntities() {
    console.log('🧹 Cleaning up inactive entities...');
    
    try {
      const inactiveEntities = await Entity.find({ isActive: false });
      let cleanedCount = 0;

      for (const entity of inactiveEntities) {
        // Check if entity has any active mentions
        const activeMentions = await Mention.find({
          entities: entity.name,
          is_deleted: false
        });

        if (activeMentions.length === 0) {
          // Remove entity if no active mentions
          await Entity.findByIdAndDelete(entity._id);
          cleanedCount++;
        }
      }

      console.log(`✅ Cleaned up ${cleanedCount} inactive entities`);
      return cleanedCount;

    } catch (error) {
      console.error('Error cleaning up inactive entities:', error);
      return 0;
    }
  }
}

export default new DataQualityService();
