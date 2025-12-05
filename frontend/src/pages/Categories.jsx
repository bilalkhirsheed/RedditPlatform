import { useState, useEffect, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { X, ChevronLeft, ChevronRight, ChevronDownIcon, ArrowUpRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BookingSearchBar from "../components/ui/booking-search-bar";
import { API_ENDPOINTS } from "@/config/api";
import { useQuery } from "@tanstack/react-query";
import { ImageWithFallback } from "@/components/ImageWithFallback";

// Get default image based on entity category
const getDefaultImage = (category, type, name) => {
  // Airlines
  if (category === 'airline' || type === 'airline' || (name && /airline|airways|air\s/i.test(name))) {
    return 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=800&h=600&fit=crop&auto=format';
  }
  
  // Destinations
  if (category === 'destination' || type === 'destination') {
    return 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&h=600&fit=crop&auto=format';
  }
  
  // Hotels
  if (category === 'hotel' || type === 'hotel') {
    return 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&h=600&fit=crop&auto=format';
  }
  
  // Activities
  if (category === 'activity' || type === 'activity') {
    return 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop&auto=format';
  }
  
  // Cruises
  if (category === 'cruise' || type === 'cruise') {
    return 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&h=600&fit=crop&auto=format';
  }
  
  // Default travel image
  return 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&h=600&fit=crop&auto=format';
};

// Fetch entities from API
const fetchEntities = async (params) => {
  const queryParams = new URLSearchParams();
  
  if (params.category) queryParams.append("category", params.category);
  if (params.type) queryParams.append("type", params.type);
  if (params.tags) queryParams.append("tags", params.tags);
  if (params.search) queryParams.append("search", params.search);
  if (params.scoreRange) {
    const ranges = Array.isArray(params.scoreRange) ? params.scoreRange : [params.scoreRange];
    ranges.forEach(range => queryParams.append("scoreRange", range));
  }
  if (params.page) queryParams.append("page", params.page);
  if (params.limit) queryParams.append("limit", params.limit);
  if (params.sort) queryParams.append("sort", params.sort);

  const response = await fetch(`${API_ENDPOINTS.ENTITIES.LIST}?${queryParams.toString()}`);
  if (!response.ok) {
    throw new Error("Failed to fetch entities");
  }
  const data = await response.json();
  
  // Debug: Log image status for airlines
  if (params.category === 'airline') {
    console.log('[Categories] Airlines fetched:', data.results?.map(e => ({
      name: e.name,
      category: e.category,
      type: e.type,
      hasImage: !!e.image,
      imageUrl: e.image?.substring(0, 80) + '...',
      fullImageUrl: e.image
    })));
    
    // Log any entities without images
    const entitiesWithoutImages = data.results?.filter(e => !e.image);
    if (entitiesWithoutImages?.length > 0) {
      console.warn('[Categories] Entities without images:', entitiesWithoutImages.map(e => e.name));
    }
  }
  
  return data;
};

const Categories = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [selectedScoreRange, setSelectedScoreRange] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const itemsPerPage = 12;

  // Update search query when URL parameter changes
  useEffect(() => {
    const urlSearch = searchParams.get("search");
    if (urlSearch && urlSearch !== searchQuery) {
      setSearchQuery(urlSearch);
    }
  }, [searchParams]);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setCurrentPage(1); // Reset to first page on new search
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Build query params
  const queryParams = useMemo(() => {
    const params = {
      page: currentPage,
      limit: itemsPerPage,
      sort: "redditScore",
    };

    // Map frontend types to backend categories/types
    if (selectedTypes.length > 0) {
      // Map "Destinations" -> "destination", "Hotels" -> "hotel", etc.
      const typeMap = {
        "Destinations": "destination",
        "Hotels": "hotel",
        "Airlines": "airline",
        "Activities": "activity",
        "Experiences": "activity"
      };
      const backendTypes = selectedTypes.map(t => typeMap[t] || t.toLowerCase()).filter(Boolean);
      if (backendTypes.length > 0) {
        params.category = backendTypes[0]; // Use first selected type as category
      }
    }

    if (selectedScoreRange.length > 0) {
      params.scoreRange = selectedScoreRange;
    }

    if (debouncedSearch.trim()) {
      params.search = debouncedSearch.trim();
    }

    return params;
  }, [selectedTypes, selectedScoreRange, debouncedSearch, currentPage]);

  // Fetch entities
  const { data, isLoading, error, isFetching } = useQuery({
    queryKey: ["entities", queryParams],
    queryFn: () => fetchEntities(queryParams),
    staleTime: 30000, // Cache for 30 seconds
  });

  const entities = data?.results || [];
  const pagination = data?.pagination || { page: 1, totalPages: 1, total: 0 };

  const toggleFilter = (category, value) => {
    const setters = {
      type: [selectedTypes, setSelectedTypes],
      score: [selectedScoreRange, setSelectedScoreRange],
    };
    const [selected, setSelected] = setters[category];
    if (selected.includes(value)) {
      setSelected(selected.filter(item => item !== value));
    } else {
      setSelected([...selected, value]);
    }
    setCurrentPage(1); // Reset to first page when filter changes
  };

  const removeFilter = (category, value) => {
    toggleFilter(category, value);
  };

  const clearAllFilters = () => {
    setSelectedTypes([]);
    setSelectedScoreRange([]);
    setSearchQuery("");
    setCurrentPage(1);
  };

  const activeFilters = [
    ...selectedTypes.map(type => ({ category: 'type', value: type, label: type })),
    ...selectedScoreRange.map(score => {
      const scoreLabel = score === "High" ? "High (90+)" : score === "Medium" ? "Medium (70+)" : "Low (<50)";
      return { category: 'score', value: score, label: scoreLabel };
    }),
  ];

  // Get sentiment label from entity data (if available)
  const getSentimentLabel = (entity) => {
    // You can add sentiment calculation based on entity data if available
    return "Positive"; // Default for now
  };

  // Format entity type for display
  const getDisplayType = (entity) => {
    const typeMap = {
      "destination": "Destinations",
      "hotel": "Hotels",
      "airline": "Airlines",
      "activity": "Activities",
      "cruise": "Cruises"
    };
    return typeMap[entity.category] || entity.type || "Destinations";
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-muted/40 to-background">
      <Header />
      
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Top Search Bar */}
        <div className="mb-8">
          <BookingSearchBar 
            showDropdown={false}
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search entities..."
            className="mt-0"
            enableAutosuggest={true}
          />
        </div>

        <div className="flex gap-8">
          {/* Left Sidebar Filters */}
          <aside className="hidden lg:block w-[220px] flex-shrink-0">
            <div className="sticky top-48 bg-card/90 backdrop-blur-lg border border-border rounded-2xl p-4">
              {/* Filter Title & Clear All */}
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase">Filters</h3>
                <button
                  onClick={clearAllFilters}
                  className="text-xs text-primary hover:underline"
                >
                  Clear All
                </button>
              </div>
              
              {/* Type Filter */}
              <div className="mb-4">
                <button className="w-full flex justify-between text-sm font-medium text-foreground">
                  Type
                  <ChevronDownIcon className="w-4 h-4" />
                </button>
                <div className="mt-2 space-y-2">
                  {["Destinations", "Hotels", "Airlines", "Activities", "Experiences"].map(type => (
                    <label key={type} className="cursor-pointer flex items-center space-x-2">
                      <Checkbox
                        checked={selectedTypes.includes(type)}
                        onCheckedChange={() => toggleFilter("type", type)}
                      />
                      <span className="text-sm text-foreground">{type}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Reddit Score Filter */}
              <div className="mb-4">
                <button className="w-full flex justify-between text-sm font-medium text-foreground">
                  Reddit Score
                  <ChevronDownIcon className="w-4 h-4" />
                </button>
                <div className="mt-2 space-y-2">
                  {["High", "Medium", "Low"].map(range => (
                    <label key={range} className="cursor-pointer flex items-center space-x-2">
                      <Checkbox
                        checked={selectedScoreRange.includes(range)}
                        onCheckedChange={() => toggleFilter("score", range)}
                      />
                      <span className="text-sm text-foreground">
                        {range} ({range === "High" ? "90+" : range === "Medium" ? "70+" : "<50"})
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <div className="flex-1 min-w-0">

            {/* Active Filters Bar */}
            {activeFilters.length > 0 && (
              <div className="bg-card/80 backdrop-blur-sm rounded-2xl px-4 py-3 mb-6 flex flex-wrap gap-2 items-center">
                {activeFilters.map((filter, i) => (
                  <button
                    key={i}
                    onClick={() => removeFilter(filter.category, filter.value)}
                    className="flex items-center space-x-1 bg-primary/10 text-primary px-2.5 py-1 rounded-full text-xs hover:bg-primary/20 transition"
                  >
                    <span>{filter.label}</span>
                    <X className="w-3 h-3" />
                  </button>
                ))}
              </div>
            )}

            {/* Loading State */}
            {(isLoading || isFetching) && (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <span className="ml-3 text-muted-foreground">Loading entities...</span>
              </div>
            )}

            {/* Error State */}
            {error && !isLoading && (
              <div className="bg-destructive/10 text-destructive p-4 rounded-xl mb-6">
                <p>Error loading entities. Please try again later.</p>
              </div>
            )}

            {/* Empty State */}
            {!isLoading && !error && entities.length === 0 && (
              <div className="text-center py-20">
                <p className="text-muted-foreground text-lg">No entities found</p>
                <p className="text-muted-foreground text-sm mt-2">Try adjusting your filters</p>
              </div>
            )}

            {/* Listings Grid */}
            {!isLoading && !error && entities.length > 0 && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-3 gap-6 mb-8">
                  {entities.map(entity => (
                    <div 
                      key={entity._id || entity.slug} 
                      className="top-48 group cursor-pointer bg-card border border-border rounded-2xl overflow-hidden hover:shadow-sm transition-all duration-300" 
                      onClick={() => navigate(`/Listing/${entity.slug || entity._id}`)}
                    >
                      <div className="relative aspect-[16/10] overflow-hidden rounded-t-2xl bg-gray-100">
                        {(() => {
                          // For airlines, prioritize entity.image (from backend airline service)
                          // For other categories, use entity.image (from Google Places) or default
                          const imageUrl = entity.image || getDefaultImage(entity.category, entity.type, entity.name);
                          const fallbackUrl = getDefaultImage(entity.category, entity.type, entity.name);
                          
                          // Debug: Log airline images to verify they're being used
                          if (entity.category === 'airline' || entity.type === 'airline') {
                            console.log(`[Categories] Airline ${entity.name}:`, {
                              hasImage: !!entity.image,
                              imageUrl: entity.image?.substring(0, 80) + '...',
                              usingDefault: !entity.image
                            });
                          }
                          
                          return (
                            <ImageWithFallback
                              src={imageUrl}
                              alt={`${entity.name} - ${entity.category || entity.type || 'Travel'}`}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              fallbackSrc={fallbackUrl}
                              loading="lazy"
                            />
                          );
                        })()}
                        <div
                          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/40 backdrop-blur-md
                                  flex items-center justify-center opacity-0 group-hover:opacity-100 
                                  transition-all duration-300 translate-y-[-6px] group-hover:translate-y-0
                                  hover:bg-black/55 cursor-pointer"
                        >
                          <ArrowUpRight className="w-5 h-5 text-white" />
                        </div>
                        <div className="absolute inset-0 bg-black/5 group-hover:bg-black/15 transition-all duration-300" />
                      </div>
                      
                      <div className="p-5">
                        <h3 className="text-lg font-semibold text-foreground mb-2 group-hover:text-gray-900 transition-colors">
                          {entity.name}
                        </h3>
                        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                          {entity.geo || entity.city || entity.country || `${entity.name} - Travel destination`}
                        </p>
                        <div className="flex flex-wrap gap-2 mb-3">
                          {entity.tags?.slice(0, 2).map((tag, i) => (
                            <span
                              key={i}
                              className="px-2.5 py-1 bg-muted/60 text-muted-foreground text-xs rounded-full"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <span className="px-2 py-1 bg-primary/10 text-primary rounded-md font-medium">
                            Score: {Math.round(entity.redditScore || 0)}
                          </span>
                          <span className="px-2 py-1 bg-primary/10 text-primary rounded-md font-medium">
                            {entity.mentionCount || 0}+ mentions
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage === 1 || isFetching}
                      className="rounded-xl"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    
                    {[...Array(pagination.totalPages)].map((_, index) => {
                      const pageNum = index + 1;
                      if (
                        pageNum === 1 ||
                        pageNum === pagination.totalPages ||
                        (pageNum >= currentPage - 1 && pageNum <= currentPage + 1)
                      ) {
                        return (
                          <Button
                            key={pageNum}
                            variant={currentPage === pageNum ? "default" : "outline"}
                            size="icon"
                            onClick={() => setCurrentPage(pageNum)}
                            disabled={isFetching}
                            className="rounded-xl"
                          >
                            {pageNum}
                          </Button>
                        );
                      } else if (pageNum === currentPage - 2 || pageNum === currentPage + 2) {
                        return <span key={pageNum} className="px-2 text-muted-foreground">...</span>;
                      }
                      return null;
                    })}

                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setCurrentPage(prev => Math.min(pagination.totalPages, prev + 1))}
                      disabled={currentPage === pagination.totalPages || isFetching}
                      className="rounded-xl"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                )}

                {/* Results Count */}
                <div className="text-center mt-4 text-sm text-muted-foreground">
                  Showing {entities.length} of {pagination.total} entities
                </div>
              </>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Categories;
