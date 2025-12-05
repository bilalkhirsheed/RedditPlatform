import { typesenseClient, entityCollectionSchema } from '../config/search.js';
import Entity from '../models/Entity.js';

class SearchService {
  constructor() {
    this.client = typesenseClient;
    this.collectionName = 'entities';
  }

  // Initialize search collection (create if doesn't exist)
  async initializeCollection() {
    try {
      // Check if collection exists
      try {
        await this.client.collections(this.collectionName).retrieve();
        console.log('✅ Typesense collection already exists');
        return true;
      } catch (error) {
        if (error.httpStatus === 404) {
          // Collection doesn't exist, create it
          console.log('📦 Creating Typesense collection...');
          await this.client.collections().create(entityCollectionSchema);
          console.log('✅ Typesense collection created successfully');
          
          // Index all existing entities
          await this.syncAllEntities();
          return true;
        }
        throw error;
      }
    } catch (error) {
      console.error('❌ Error initializing Typesense collection:', error.message);
      return false;
    }
  }

  // Convert entity to search document
  entityToDocument(entity) {
    // Combine name, aliases, city, country, tags into searchable array
    const searchable = [
      entity.name || '',
      ...(entity.aliases || []),
      entity.city || '',
      entity.country || '',
      ...(entity.tags || []),
    ].filter(Boolean);

    return {
      id: entity._id.toString(),
      name: entity.name || '',
      slug: entity.slug || '',
      category: entity.category || entity.type || '',
      type: entity.type || '',
      city: entity.city || '',
      country: entity.country || '',
      geo: entity.geo || '',
      tags: entity.tags || [],
      aliases: entity.aliases || [],
      redditScore: entity.redditScore || 0,
      mentionCount: entity.mentionCount || 0,
      uniqueUsers: entity.uniqueUsers || 0,
      isActive: entity.isActive !== undefined ? entity.isActive : true,
      searchable: searchable,
    };
  }

  // Index a single entity
  async indexEntity(entity) {
    try {
      const document = this.entityToDocument(entity);
      await this.client.collections(this.collectionName).documents().upsert(document);
      return true;
    } catch (error) {
      console.error(`❌ Error indexing entity ${entity.name}:`, error.message);
      return false;
    }
  }

  // Remove entity from index
  async removeEntity(entityId) {
    try {
      await this.client.collections(this.collectionName).documents(entityId.toString()).delete();
      return true;
    } catch (error) {
      if (error.httpStatus !== 404) {
        console.error(`❌ Error removing entity ${entityId}:`, error.message);
      }
      return false;
    }
  }

  // Sync all entities to search index
  async syncAllEntities() {
    try {
      console.log('🔄 Syncing all entities to Typesense...');
      const entities = await Entity.find({ isActive: true }).lean();
      console.log(`📊 Found ${entities.length} entities to sync`);

      const documents = entities.map(entity => this.entityToDocument(entity));
      
      // Batch import (Typesense supports batch import)
      const batchSize = 100;
      let indexed = 0;

      for (let i = 0; i < documents.length; i += batchSize) {
        const batch = documents.slice(i, i + batchSize);
        try {
          await this.client.collections(this.collectionName).documents().import(batch, { action: 'upsert' });
          indexed += batch.length;
          console.log(`   ✅ Indexed ${indexed}/${entities.length} entities...`);
        } catch (error) {
          console.error(`❌ Error indexing batch:`, error.message);
        }
      }

      console.log(`✅ Successfully synced ${indexed} entities to Typesense`);
      return indexed;
    } catch (error) {
      console.error('❌ Error syncing entities:', error.message);
      return 0;
    }
  }

  // Search entities
  async search(query, options = {}) {
    try {
      const {
        page = 1,
        perPage = 20,
        filterBy = null,
        sortBy = 'redditScore:desc',
        facetBy = null,
      } = options;

      const searchParams = {
        q: query || '*',
        query_by: 'searchable,name,aliases,city,country,tags',
        query_by_weights: '4,3,2,2,2,1', // Name has highest weight
        filter_by: filterBy || 'isActive:true',
        sort_by: sortBy,
        per_page: perPage,
        page: page,
        typo_tolerance: 2, // Allow 2 character typos
        num_typos: 2,
        drop_tokens_threshold: 0,
      };

      // Add facets if specified
      if (facetBy) {
        searchParams.facet_by = facetBy;
      }

      const searchResults = await this.client.collections(this.collectionName).documents().search(searchParams);

      // Transform results to match expected format
      return {
        results: searchResults.hits.map(hit => hit.document),
        found: searchResults.found,
        page: searchResults.page,
        search_time_ms: searchResults.search_time_ms,
        facets: searchResults.facet_counts || [],
      };
    } catch (error) {
      console.error('❌ Search error:', error.message);
      
      // Fallback to empty results if Typesense is unavailable
      if (error.message.includes('ECONNREFUSED') || error.message.includes('ENOTFOUND')) {
        console.warn('⚠️ Typesense unavailable, falling back to empty results');
        return {
          results: [],
          found: 0,
          page: 1,
          search_time_ms: 0,
          facets: [],
        };
      }
      
      throw error;
    }
  }

  // Autocomplete suggestions
  async autocomplete(query, limit = 10) {
    try {
      const queryTrimmed = query?.trim() || '';
      if (!queryTrimmed) return [];
      
      console.log(`[Typesense Autocomplete] Searching for: "${queryTrimmed}"`);
      
      const searchParams = {
        q: queryTrimmed,
        query_by: 'searchable,name,aliases,city,country',
        filter_by: 'isActive:true',
        sort_by: 'redditScore:desc',
        per_page: limit,
        typo_tolerance: 0, // Disable typo tolerance for exact prefix matching
        num_typos: 0,
        prefix: true, // Enable prefix matching
      };

      const searchResults = await this.client.collections(this.collectionName).documents().search(searchParams);

      console.log(`[Typesense Autocomplete] Found ${searchResults.hits.length} results`);

      // Filter results to ensure they actually start with the query
      const queryLower = queryTrimmed.toLowerCase();
      const validResults = searchResults.hits.filter(hit => {
        const name = hit.document.name?.toLowerCase() || '';
        const city = hit.document.city?.toLowerCase() || '';
        const country = hit.document.country?.toLowerCase() || '';
        const aliases = (hit.document.aliases || []).map(a => a?.toLowerCase() || '');
        
        return name.startsWith(queryLower) || 
               city.startsWith(queryLower) || 
               country.startsWith(queryLower) ||
               aliases.some(alias => alias.startsWith(queryLower));
      });

      console.log(`[Typesense Autocomplete] Returning ${validResults.length} valid prefix-matching results`);

      // Return simplified results for autocomplete
      return validResults.map(hit => ({
        name: hit.document.name,
        slug: hit.document.slug,
        category: hit.document.category,
        city: hit.document.city,
        country: hit.document.country,
        highlight: hit.highlights || [],
      }));
    } catch (error) {
      console.error('❌ Autocomplete error:', error.message);
      
      // Fallback to empty results
      if (error.message.includes('ECONNREFUSED') || error.message.includes('ENOTFOUND')) {
        return [];
      }
      
      throw error;
    }
  }

  // Search with tag filters
  async searchWithTags(query, tags = [], options = {}) {
    try {
      let filterBy = 'isActive:true';

      // Add tag filters
      if (tags && tags.length > 0) {
        const tagFilters = tags.map(tag => `tags:${tag}`).join(' && ');
        filterBy += ` && (${tagFilters})`;
      }

      return await this.search(query, {
        ...options,
        filterBy: filterBy,
        facetBy: 'tags,category,country',
      });
    } catch (error) {
      console.error('❌ Search with tags error:', error.message);
      throw error;
    }
  }
}

export default new SearchService();

