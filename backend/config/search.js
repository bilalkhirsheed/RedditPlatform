import dotenv from 'dotenv';
import Typesense from 'typesense';

dotenv.config();

// Typesense configuration
const typesenseConfig = {
  nodes: [
    {
      host: process.env.TYPESENSE_HOST || 'localhost',
      port: parseInt(process.env.TYPESENSE_PORT || '8108'),
      protocol: process.env.TYPESENSE_PROTOCOL || 'http',
    },
  ],
  apiKey: process.env.TYPESENSE_API_KEY || 'xyz', // Master API key
  connectionTimeoutSeconds: 10, // Increased for cloud connections
};

// Create Typesense client
const typesenseClient = new Typesense.Client(typesenseConfig);

// Collection schema for entities
const entityCollectionSchema = {
  name: 'entities',
  fields: [
    { name: 'name', type: 'string', facet: false },
    { name: 'slug', type: 'string', facet: false },
    { name: 'category', type: 'string', facet: true },
    { name: 'type', type: 'string', facet: true },
    { name: 'city', type: 'string', facet: true },
    { name: 'country', type: 'string', facet: true },
    { name: 'geo', type: 'string', facet: false },
    { name: 'tags', type: 'string[]', facet: true },
    { name: 'aliases', type: 'string[]', facet: false },
    { name: 'redditScore', type: 'float', facet: false },
    { name: 'mentionCount', type: 'int32', facet: false },
    { name: 'uniqueUsers', type: 'int32', facet: false },
    { name: 'isActive', type: 'bool', facet: true },
    // Multi-field for search: searches name, aliases, city, country, tags
    {
      name: 'searchable',
      type: 'string[]',
      facet: false,
      optional: true,
    },
  ],
  default_sorting_field: 'redditScore',
};

export { typesenseClient, entityCollectionSchema };

