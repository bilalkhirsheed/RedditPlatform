import { createClient } from '@sanity/client';
import imageUrlBuilder from '@sanity/image-url';

// Initialize Sanity client
export const client = createClient({
  projectId: import.meta.env.VITE_SANITY_PROJECT_ID || 'ck19bsi7',
  dataset: import.meta.env.VITE_SANITY_DATASET || 'production',
  useCdn: false, // Set to false to avoid CORS issues - CDN has stricter CORS policies
  apiVersion: '2024-01-01', // Use current date (YYYY-MM-DD) to target the latest API version
});

// Set up the image URL builder
const builder = imageUrlBuilder(client);

// Helper function to generate image URLs from Sanity image references
export const urlFor = (source) => {
  if (!source) return null;
  return builder.image(source);
};

// GROQ query to fetch all blog posts
export const getAllBlogPosts = async () => {
  const query = `*[_type == "post"] | order(publishedAt desc) {
    _id,
    title,
    slug,
    description,
    mainImage,
    "imageUrl": mainImage.asset->url,
    "imageAsset": mainImage.asset,
    author->{
      name,
      image,
      "imageUrl": image.asset->url
    },
    publishedAt,
    readTime,
    category,
    featured,
    body
  }`;
  
  return await client.fetch(query);
};

// GROQ query to fetch a single blog post by slug
export const getBlogPostBySlug = async (slug) => {
  const query = `*[_type == "post" && slug.current == $slug][0] {
    _id,
    title,
    slug,
    description,
    mainImage,
    "imageUrl": mainImage.asset->url,
    "imageAsset": mainImage.asset,
    author->{
      name,
      image,
      "imageUrl": image.asset->url,
      "imageAsset": image.asset,
      bio
    },
    publishedAt,
    readTime,
    category,
    featured,
    body
  }`;
  
  return await client.fetch(query, { slug });
};

// GROQ query to fetch a single blog post by ID
export const getBlogPostById = async (id) => {
  const query = `*[_type == "post" && _id == $id][0] {
    _id,
    title,
    slug,
    description,
    mainImage,
    "imageUrl": mainImage.asset->url,
    "imageAsset": mainImage.asset,
    author->{
      name,
      image,
      "imageUrl": image.asset->url,
      "imageAsset": image.asset,
      bio
    },
    publishedAt,
    readTime,
    category,
    featured,
    body
  }`;
  
  return await client.fetch(query, { id });
};

// GROQ query to fetch featured blog posts
export const getFeaturedBlogPosts = async () => {
  const query = `*[_type == "post" && featured == true] | order(publishedAt desc) {
    _id,
    title,
    slug,
    description,
    mainImage,
    "imageUrl": mainImage.asset->url,
    "imageAsset": mainImage.asset,
    author->{
      name
    },
    publishedAt,
    readTime,
    category,
    featured
  }`;
  
  return await client.fetch(query);
};

// GROQ query to fetch related blog posts by category
export const getRelatedBlogPosts = async (category, excludeId, limit = 2) => {
  const query = `*[_type == "post" && category == $category && _id != $excludeId] | order(publishedAt desc) [0...$limit] {
    _id,
    title,
    slug,
    description,
    mainImage,
    "imageUrl": mainImage.asset->url,
    "imageAsset": mainImage.asset,
    author->{
      name
    },
    publishedAt,
    readTime,
    category
  }`;
  
  return await client.fetch(query, { category, excludeId, limit });
};

// GROQ query to search blog posts (server-side search)
export const searchBlogPosts = async (searchTerm) => {
  if (!searchTerm || searchTerm.trim() === '') {
    return getAllBlogPosts();
  }

  const query = `*[_type == "post" && (
    title match $searchTerm ||
    description match $searchTerm ||
    category match $searchTerm ||
    author->name match $searchTerm ||
    body[].children[].text match $searchTerm
  )] | order(publishedAt desc) {
    _id,
    title,
    slug,
    description,
    mainImage,
    "imageUrl": mainImage.asset->url,
    "imageAsset": mainImage.asset,
    author->{
      name,
      image,
      "imageUrl": image.asset->url
    },
    publishedAt,
    readTime,
    category,
    featured,
    body
  }`;
  
  // Sanity uses * for wildcard matching
  const searchPattern = `*${searchTerm}*`;
  return await client.fetch(query, { searchTerm: searchPattern });
};

