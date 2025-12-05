import { useState, useEffect, useMemo } from 'react';
import Header from "@/components/Header";
import { BlogCard } from '../components/BlogCard';
import { FeaturedBlogCard } from '../components/FeaturedBlogCard';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Search, X, Filter } from 'lucide-react';
import { getAllBlogPosts, getFeaturedBlogPosts } from '@/lib/sanity';
import { useQuery } from '@tanstack/react-query';

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300); // 300ms delay

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch all blog posts
  const { data: allPosts = [], isLoading, error } = useQuery({
    queryKey: ['blogPosts'],
    queryFn: getAllBlogPosts,
  });

  // Fetch featured posts
  const { data: featuredPosts = [] } = useQuery({
    queryKey: ['featuredPosts'],
    queryFn: getFeaturedBlogPosts,
  });

  // Enhanced search filtering with category and text search
  const filteredPosts = useMemo(() => {
    let posts = allPosts;

    // First, filter by category if selected
    if (selectedCategory) {
      posts = posts.filter(post => 
        post.category?.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    // Then, apply text search if there's a search query
    if (debouncedSearch.trim()) {
      const query = debouncedSearch.toLowerCase().trim();
      const searchTerms = query.split(' ').filter(term => term.length > 0);

      posts = posts.filter(post => {
        // Create a searchable text from all post fields
        const searchableText = [
          post.title,
          post.description,
          post.category,
          post.author?.name,
          // Extract text from body if available (first few blocks)
          post.body?.slice(0, 3)?.map(block => 
            block.children?.map(child => child.text).join(' ')
          ).join(' ')
        ].filter(Boolean).join(' ').toLowerCase();

        // Check if any search term is found (OR logic - more permissive)
        return searchTerms.some(term => searchableText.includes(term));
      });
    }

    return posts;
  }, [allPosts, debouncedSearch, selectedCategory]);

  const latestPosts = allPosts.slice(0, 5);

  // Get unique categories for filter
  const categories = useMemo(() => {
    const cats = [...new Set(allPosts.map(post => post.category).filter(Boolean))];
    return cats.sort();
  }, [allPosts]);

  const clearSearch = () => {
    setSearchQuery('');
    setDebouncedSearch('');
  };

  const clearCategoryFilter = () => {
    setSelectedCategory('');
  };

  const handleCategoryClick = (category) => {
    // If clicking the same category, deselect it
    if (selectedCategory === category) {
      setSelectedCategory('');
    } else {
      setSelectedCategory(category);
      // Clear text search when selecting a category
      setSearchQuery('');
      setDebouncedSearch('');
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <Header />

      {/* Hero Section */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h1 className="text-4xl md:text-5xl text-gray-900">
              Travel <span className="text-[#FF5722]">Insights</span> & Stories
            </h1>
            <p className="text-gray-600 text-lg">
              Expert guides, destination insights, and travel inspiration from around the world
            </p>
            
            {/* Search Bar */}
            <div className="relative max-w-xl mx-auto">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 z-10" size={20} />
                <Input
                  type="search"
                  placeholder="Search articles by title, author, category, or content..."
                  className="pl-12 pr-12 h-12 border-gray-300 focus:border-[#FF5722] focus:ring-2 focus:ring-[#FF5722]/20"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      clearSearch();
                    }
                  }}
                />
                {searchQuery && (
                  <button
                    onClick={clearSearch}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    aria-label="Clear search"
                  >
                    <X size={18} />
                  </button>
                )}
              </div>
              
              {/* Search Results Info */}
              {(debouncedSearch || selectedCategory) && (
                <div className="mt-3 text-center space-y-2">
                  <p className="text-sm text-gray-600">
                    Found <span className="font-semibold text-[#FF5722]">{filteredPosts.length}</span> article{filteredPosts.length !== 1 ? 's' : ''}
                    {selectedCategory && (
                      <> in <span className="font-semibold text-[#FF5722]">{selectedCategory}</span></>
                    )}
                    {debouncedSearch && (
                      <> matching <span className="font-semibold text-[#FF5722]">"{debouncedSearch}"</span></>
                    )}
                  </p>
                  {(debouncedSearch || selectedCategory) && (
                    <button
                      onClick={() => {
                        clearSearch();
                        clearCategoryFilter();
                      }}
                      className="text-xs text-[#FF5722] hover:underline"
                    >
                      Clear all filters
                    </button>
                  )}
                </div>
              )}

              {/* Category Quick Filters */}
              {categories.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2 justify-center">
                  <span className="text-sm text-gray-600 flex items-center gap-1">
                    <Filter size={14} />
                    Filter by category:
                  </span>
                  {categories.map((category) => (
                    <button
                      key={category}
                      onClick={() => handleCategoryClick(category)}
                      className={`px-3 py-1 text-xs rounded-full transition-colors ${
                        selectedCategory === category
                          ? 'bg-[#FF5722] text-white font-semibold'
                          : 'bg-gray-100 hover:bg-[#FF5722] hover:text-white text-gray-700'
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="flex gap-8">
          {/* Left Column - Blog Grid */}
          <main className="flex-1 min-w-0">
            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <div className="text-gray-600">Loading blog posts...</div>
              </div>
            ) : error ? (
              <div className="flex items-center justify-center py-20">
                <div className="text-red-600 max-w-2xl text-center space-y-2">
                  <div className="font-semibold">Error loading blog posts</div>
                  <div className="text-sm">
                    {error.message?.includes('CORS') || error.message?.includes('403') ? (
                      <>
                        <p>CORS or 403 error detected. Please configure CORS in Sanity:</p>
                        <ol className="list-decimal list-inside mt-2 space-y-1 text-left">
                          <li>Go to <a href="https://sanity.io/manage" target="_blank" rel="noopener" className="text-[#FF5722] underline">sanity.io/manage</a></li>
                          <li>Select your project</li>
                          <li>Go to Settings → API → CORS origins</li>
                          <li>Add: <code className="bg-gray-100 px-1 rounded">http://localhost:8080</code></li>
                          <li>Save and restart your dev server</li>
                        </ol>
                      </>
                    ) : (
                      <p>Please check your Sanity configuration and ensure CORS is set up correctly.</p>
                    )}
                  </div>
                </div>
              </div>
            ) : filteredPosts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 space-y-4">
                <div className="text-gray-400">
                  <Search size={48} />
                </div>
                <div className="text-center space-y-2">
                  <h3 className="text-xl font-semibold text-gray-900">No articles found</h3>
                  <p className="text-gray-600 max-w-md">
                    {debouncedSearch ? (
                      <>
                        We couldn't find any articles matching <span className="font-semibold">"{debouncedSearch}"</span>.
                        Try different keywords or clear your search.
                      </>
                    ) : (
                      'No blog posts available at the moment.'
                    )}
                  </p>
                  {debouncedSearch && (
                    <Button
                      onClick={clearSearch}
                      variant="outline"
                      className="mt-4"
                    >
                      Clear Search
                    </Button>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPosts.map((post) => (
                  <BlogCard key={post._id} post={post} />
                ))}
              </div>
            )}
          </main>

          {/* Right Column - Featured Sidebar */}
          <aside className="hidden lg:block w-80 flex-shrink-0 space-y-8">
            {/* Featured Section */}
            <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
              <h3 className="text-gray-900 mb-6">Featured</h3>
              <div className="space-y-6">
                {featuredPosts.length > 0 ? (
                  featuredPosts.map((post) => (
                    <FeaturedBlogCard key={post._id} post={post} />
                  ))
                ) : (
                  <p className="text-sm text-gray-500">No featured posts yet.</p>
                )}
              </div>
            </div>

            {/* Latest Section */}
            <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
              <h3 className="text-gray-900 mb-6">Latest</h3>
              <div className="space-y-6">
                {latestPosts.length > 0 ? (
                  latestPosts.map((post) => (
                    <FeaturedBlogCard key={post._id} post={post} />
                  ))
                ) : (
                  <p className="text-sm text-gray-500">No posts yet.</p>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="container mx-auto px-4 py-8 space-y-4">
          <div className="text-gray-600">
            <p>
              <strong>Travel insights powered by community.</strong> Updated weekly.{' '}
              <a href="#" className="text-[#FF5722] hover:text-[#F4511E] underline">
                Submit your story
              </a>
            </p>
          </div>
          <div className="text-gray-500 text-sm">
            All content is for informational purposes only. Always verify travel information
            independently before making decisions.
          </div>
        </div>
      </footer>
    </div>
  );
}