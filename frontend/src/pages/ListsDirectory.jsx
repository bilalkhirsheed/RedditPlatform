import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  TrendingUp, 
  Sparkles, 
  Star, 
  Gem, 
  ArrowRight, 
  Loader2,
  MapPin,
  Calendar
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { API_ENDPOINTS } from "@/config/api";
import { useQuery } from "@tanstack/react-query";
import { ImageWithFallback } from "@/components/ImageWithFallback";

// Get default image based on entity category
const getDefaultImage = (category, type, name) => {
  if (category === 'airline' || type === 'airline' || (name && /airline|airways|air\s/i.test(name))) {
    return 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=800&h=600&fit=crop&auto=format';
  }
  if (category === 'destination' || type === 'destination') {
    return 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&h=600&fit=crop&auto=format';
  }
  if (category === 'hotel' || type === 'hotel') {
    return 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&h=600&fit=crop&auto=format';
  }
  if (category === 'activity' || type === 'activity') {
    return 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop&auto=format';
  }
  return 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&h=600&fit=crop&auto=format';
};

// Fetch lists from API
const fetchLists = async () => {
  const response = await fetch(API_ENDPOINTS.LISTS.ALL);
  if (!response.ok) {
    throw new Error("Failed to fetch lists");
  }
  return response.json();
};

const ListsDirectory = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("all");

  const { data, isLoading, error } = useQuery({
    queryKey: ["lists"],
    queryFn: fetchLists,
    staleTime: 300000, // Cache for 5 minutes
  });

  const formatMentions = (count) => {
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}K`;
    }
    return count?.toString() || "0";
  };

  const getDisplayType = (entity) => {
    const typeMap = {
      destination: "Destination",
      hotel: "Hotel",
      airline: "Airline",
      activity: "Activity",
      cruise: "Cruise"
    };
    return typeMap[entity.category] || entity.type || "Travel";
  };

  const tabs = [
    { id: "all", label: "All Lists", icon: Star },
    { id: "top", label: "Top Rated", icon: Star },
    { id: "trending", label: "Trending", icon: TrendingUp },
    { id: "emerging", label: "Emerging", icon: Sparkles },
    { id: "hiddenGems", label: "Hidden Gems", icon: Gem },
  ];

  const getCurrentList = () => {
    if (!data) return [];
    
    if (activeTab === "all") {
      // Combine all lists and remove duplicates
      const allEntities = [...(data.top || []), ...(data.trending || []), ...(data.emerging || []), ...(data.hiddenGems || [])];
      const uniqueEntities = Array.from(
        new Map(allEntities.map(item => [item.slug || item._id, item])).values()
      );
      return uniqueEntities.slice(0, 40); // Limit to 40 for "all"
    }
    
    return data[activeTab] || [];
  };

  const currentList = getCurrentList();

  return (
    <div className="min-h-screen bg-gradient-to-b from-muted/40 to-background">
      <Header />
      
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border-b border-border">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="max-w-6xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
              Lists Directory
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Discover curated collections of top-rated destinations, trending places, emerging hotspots, and hidden gems based on Reddit discussions.
            </p>
          </div>
        </div>
      </div>

      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Tabs */}
        <div className="mb-8">
          <div className="flex flex-wrap gap-2 justify-center">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all
                    ${
                      activeTab === tab.id
                        ? "bg-primary text-primary-foreground shadow-md"
                        : "bg-card text-foreground hover:bg-muted border border-border"
                    }
                  `}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-3 text-muted-foreground">Loading lists...</span>
          </div>
        )}

        {/* Error State */}
        {error && !isLoading && (
          <div className="bg-destructive/10 text-destructive p-4 rounded-xl mb-6 text-center">
            <p>Error loading lists. Please try again later.</p>
          </div>
        )}

        {/* Lists Grid */}
        {!isLoading && !error && currentList.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {currentList.map((entity) => (
              <div
                key={entity._id || entity.slug}
                onClick={() => navigate(`/Listing/${entity.slug || entity._id}`)}
                className="group cursor-pointer bg-card border border-border rounded-2xl overflow-hidden hover:shadow-lg transition-all duration-300"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-gray-100">
                  <ImageWithFallback
                    src={entity.image || getDefaultImage(entity.category, entity.type, entity.name)}
                    alt={entity.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    fallbackSrc={getDefaultImage(entity.category, entity.type, entity.name)}
                    loading="lazy"
                  />
                  <div className="absolute top-3 right-3">
                    <span className="px-2.5 py-1 bg-black/60 backdrop-blur-sm text-white text-xs rounded-full font-medium">
                      {getDisplayType(entity)}
                    </span>
                  </div>
                  <div className="absolute inset-0 bg-black/5 group-hover:bg-black/15 transition-all duration-300" />
                </div>
                
                <div className="p-5">
                  <h3 className="text-lg font-semibold text-foreground mb-2 group-hover:text-primary transition-colors line-clamp-1">
                    {entity.name}
                  </h3>
                  
                  {(entity.geo || entity.city || entity.country) && (
                    <div className="flex items-center text-sm text-muted-foreground mb-3">
                      <MapPin className="w-4 h-4 mr-1" />
                      <span className="line-clamp-1">
                        {entity.geo || entity.city || entity.country}
                      </span>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2 mb-3">
                    {entity.tags?.slice(0, 2).map((tag, i) => (
                      <span
                        key={i}
                        className="px-2 py-1 bg-muted/60 text-muted-foreground text-xs rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-border">
                    <div className="flex items-center gap-4 text-xs">
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        <span className="font-medium text-foreground">
                          {Math.round(entity.redditScore || 0)}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <TrendingUp className="w-4 h-4 text-primary" />
                        <span className="text-muted-foreground">
                          {formatMentions(entity.mentionCount || 0)}
                        </span>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && currentList.length === 0 && (
          <div className="text-center py-20">
            <p className="text-muted-foreground text-lg">No items found in this list</p>
            <p className="text-muted-foreground text-sm mt-2">Try selecting a different tab</p>
          </div>
        )}

        {/* List Statistics */}
        {!isLoading && !error && data && (
          <div className="mt-12 grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-card border border-border rounded-xl p-6 text-center">
              <Star className="w-8 h-8 text-primary mx-auto mb-2" />
              <div className="text-2xl font-bold text-foreground">{data.top?.length || 0}</div>
              <div className="text-sm text-muted-foreground">Top Rated</div>
            </div>
            <div className="bg-card border border-border rounded-xl p-6 text-center">
              <TrendingUp className="w-8 h-8 text-primary mx-auto mb-2" />
              <div className="text-2xl font-bold text-foreground">{data.trending?.length || 0}</div>
              <div className="text-sm text-muted-foreground">Trending</div>
            </div>
            <div className="bg-card border border-border rounded-xl p-6 text-center">
              <Sparkles className="w-8 h-8 text-primary mx-auto mb-2" />
              <div className="text-2xl font-bold text-foreground">{data.emerging?.length || 0}</div>
              <div className="text-sm text-muted-foreground">Emerging</div>
            </div>
            <div className="bg-card border border-border rounded-xl p-6 text-center">
              <Gem className="w-8 h-8 text-primary mx-auto mb-2" />
              <div className="text-2xl font-bold text-foreground">{data.hiddenGems?.length || 0}</div>
              <div className="text-sm text-muted-foreground">Hidden Gems</div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default ListsDirectory;


