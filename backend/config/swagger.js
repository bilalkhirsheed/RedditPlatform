import swaggerJsdoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Reddit Travel Platform API',
      version: '1.0.0',
      description: 'API documentation for Reddit Travel Platform - Entity recognition, rankings, search, and more',
      contact: {
        name: 'API Support',
      },
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Local development server',
      },
    ],
    tags: [
      { name: 'Rankings', description: 'Entity rankings and scores' },
      { name: 'Entities', description: 'Travel entity information' },
      { name: 'Search', description: 'Search and autocomplete' },
      { name: 'Tags', description: 'Entity tags and categories' },
      { name: 'Trending', description: 'Trending entities' },
      { name: 'Lists', description: 'Curated entity lists' },
      { name: 'Tracking', description: 'Affiliate link tracking' },
      { name: 'User', description: 'User preferences and consent' },
      { name: 'Mentions', description: 'Reddit mentions' },
    ],
  },
  apis: [
    './routes/*.js',
    './server.js',
  ],
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;



