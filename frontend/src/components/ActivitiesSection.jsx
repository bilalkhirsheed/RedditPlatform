import { useNavigate } from "react-router-dom";
import { ArrowUpRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { API_ENDPOINTS } from "@/config/api";
import { useQuery } from "@tanstack/react-query";
import { ImageWithFallback } from "./ImageWithFallback";

// Fallback image
const defaultImage = "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop";

// Fetch top activities from API
const fetchActivities = async () => {
  const queryParams = new URLSearchParams({
    category: "activity",
    limit: "6",
    sort: "redditScore",
  });

  const response = await fetch(`${API_ENDPOINTS.ENTITIES.LIST}?${queryParams.toString()}`);
  if (!response.ok) {
    throw new Error("Failed to fetch activities");
  }
  const data = await response.json();
  return data.results || [];
};

export default function ActivitiesSection() {
  const navigate = useNavigate();

  // Fetch activities
  const { data: activities = [], isLoading } = useQuery({
    queryKey: ["popularActivities"],
    queryFn: fetchActivities,
    staleTime: 300000, // Cache for 5 minutes
  });

  const handleActivityClick = (activity) => {
    navigate(`/Listing/${activity.slug || activity._id}`);
  };

  return (
    <section className="py-10 sm:py-14 md:py-16 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* HEADER */}
        <div className="mb-6 sm:mb-8 md:mb-10">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-semibold text-neutral-900 tracking-tight">
            Explore Activities
          </h2>
          <p className="mt-1.5 text-neutral-600 max-w-xl text-sm md:text-base">
            Adventures recommended by real travelers across Reddit communities.
          </p>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-3 text-neutral-600">Loading activities...</span>
          </div>
        )}

        {/* MASONRY GRID */}
        {!isLoading && activities.length > 0 && (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
            {activities.map((activity) => (
              <div
                key={activity._id || activity.slug}
                onClick={() => handleActivityClick(activity)}
                className="relative break-inside-avoid overflow-hidden rounded-xl shadow-sm 
                   hover:shadow-md transition cursor-pointer group"
              >
                {/* IMAGE */}
                <ImageWithFallback
                  src={activity.image || defaultImage}
                  alt={activity.name}
                  className="w-full h-auto object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  fallbackSrc={defaultImage}
                />

                {/* DARK OVERLAY */}
                <div className="absolute inset-0 bg-black/30 group-hover:bg-black/50 transition-all duration-300" />

                {/* TEXT ON IMAGE */}
                <div className="absolute bottom-0 left-0 right-0 p-4 pb-5">
                  <h3 className="text-lg font-semibold text-white">{activity.name}</h3>
                  <p className="mt-1 text-sm text-white/90">
                    {activity.geo || activity.city || activity.country || "Popular activity"}
                  </p>
                </div>

                {/* HOVER 45° ARROW */}
                <div
                  className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/40 backdrop-blur-md
                             flex items-center justify-center opacity-0 group-hover:opacity-100 
                             transition-all duration-300 translate-y-[-6px] group-hover:translate-y-0
                             hover:bg-black/55 cursor-pointer"
                >
                  <ArrowUpRight className="w-5 h-5 text-white" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && activities.length === 0 && (
          <div className="text-center py-20">
            <p className="text-neutral-600">No activities found</p>
          </div>
        )}

        {/* See More Button */}
        {!isLoading && activities.length > 0 && (
          <div className="text-center mt-10">
            <Button
              variant="outline"
              size="lg"
              onClick={() => navigate("/Categories?category=activity")}
              className="group text-primary hover:bg-primary hover:text-white transition-all"
            >
              See More Activities
              <ArrowUpRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
