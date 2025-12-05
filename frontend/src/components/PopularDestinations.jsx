import { useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from "lucide-react";
import { API_ENDPOINTS } from "@/config/api";
import { useQuery } from "@tanstack/react-query";
import { ImageWithFallback } from "./ImageWithFallback";

// Fallback image
const defaultImage = "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&h=600&fit=crop";

// Fetch top destinations from API
const fetchDestinations = async () => {
  const queryParams = new URLSearchParams({
    category: "destination",
    limit: "7", // 6 destinations + 1 "See more" card
    sort: "redditScore",
  });

  const response = await fetch(`${API_ENDPOINTS.ENTITIES.LIST}?${queryParams.toString()}`);
  if (!response.ok) {
    throw new Error("Failed to fetch destinations");
  }
  const data = await response.json();
  return data.results || [];
};

export default function PopularDestinations() {
  const navigate = useNavigate();
  const scrollRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Fetch destinations
  const { data: destinations = [], isLoading } = useQuery({
    queryKey: ["popularDestinations"],
    queryFn: fetchDestinations,
    staleTime: 300000, // Cache for 5 minutes
  });

  // Add "See more" card
  const allDestinations = [
    ...destinations.slice(0, 6), // Limit to 6 destinations
    { _id: "see-more", name: "See more", isSeeMore: true, slug: "categories" }
  ];

  // Update carousel index when destinations change
  useEffect(() => {
    if (allDestinations.length > 0 && currentIndex >= allDestinations.length) {
      setCurrentIndex(0);
    }
  }, [allDestinations.length, currentIndex]);

  const scroll = (dir) => {
    if (!scrollRef.current) return;
    const delta = dir === "left" ? -450 : 450;
    scrollRef.current.scrollBy({ left: delta, behavior: "smooth" });
  };

  // Mobile carousel navigation
  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev === 0 ? allDestinations.length - 1 : prev - 1));
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev === allDestinations.length - 1 ? 0 : prev + 1));
  };

  // Format mention count
  const formatMentions = (count) => {
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}K`;
    }
    return count.toString();
  };

  // Handle destination click
  const handleDestinationClick = (destination) => {
    if (destination.isSeeMore) {
      navigate("/Categories");
    } else {
      navigate(`/Listing/${destination.slug || destination._id}`);
    }
  };

  return (
    <section id="categories" className="py-10 sm:py-14 md:py-16 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sm:gap-0 mb-6 sm:mb-8 md:mb-10">
          <div className="flex-1">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-semibold text-neutral-900 tracking-tight">
              Popular Reddit Destinations
            </h2>
            <p className="mt-1.5 text-neutral-600 max-w-xl text-sm md:text-base">
              Trending travel spots based on real conversations.
            </p>
          </div>

          {/* Scroll buttons - Hidden on mobile, visible on desktop */}
          <div className="hidden sm:flex gap-2 sm:ml-4">
            <button
              onClick={() => scroll("left")}
              className="p-2 rounded-md border border-neutral-300 hover:bg-neutral-100 transition shrink-0"
              aria-label="Scroll left"
            >
              <ChevronLeft className="w-5 h-5 text-neutral-800" />
            </button>

            <button
              onClick={() => scroll("right")}
              className="p-2 rounded-md border border-neutral-300 hover:bg-neutral-100 transition shrink-0"
              aria-label="Scroll right"
            >
              <ChevronRight className="w-5 h-5 text-neutral-800" />
            </button>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-3 text-neutral-600">Loading destinations...</span>
          </div>
        )}

        {/* MOBILE CAROUSEL - Shows one at a time */}
        {!isLoading && allDestinations.length > 0 && (
          <div className="sm:hidden relative">
            <div className="relative overflow-hidden rounded-xl">
              <div
                className="flex transition-transform duration-500 ease-in-out"
                style={{ transform: `translateX(-${currentIndex * 100}%)` }}
              >
                {allDestinations.map((d, index) => (
                  <div
                    key={d._id || d.slug || index}
                    className="w-full flex-shrink-0 px-2"
                  >
                    {d.isSeeMore ? (
                      <div 
                        onClick={() => handleDestinationClick(d)}
                        className="w-full h-[320px] rounded-xl border border-neutral-200 flex items-center justify-center bg-neutral-50 hover:bg-neutral-100 transition cursor-pointer shadow-sm"
                      >
                        <div className="text-center">
                          <p className="text-base font-medium text-neutral-800 mb-1">
                            See more
                          </p>
                          <ArrowRight className="w-5 h-5 text-neutral-700 mx-auto" />
                        </div>
                      </div>
                    ) : (
                      <div 
                        onClick={() => handleDestinationClick(d)}
                        className="group relative w-full h-[320px] rounded-xl overflow-hidden cursor-pointer shadow-sm hover:shadow-md transition-all duration-300 bg-neutral-100"
                      >
                        <ImageWithFallback
                          src={d.image || defaultImage}
                          alt={d.name}
                          className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.02] transition"
                          fallbackSrc={defaultImage}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>
                        <div className="absolute bottom-0 left-0 p-4 w-full">
                          <h3 className="text-lg font-semibold text-white">
                            {d.name}
                          </h3>
                          <div className="flex items-center text-gray-200 mt-1 text-sm">
                            <TrendingUp className="w-4 h-4 mr-1 text-white/80" />
                            {formatMentions(d.mentionCount || 0)} Reddit mentions
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Mobile Navigation Buttons */}
            <button
              onClick={goToPrevious}
              className="absolute left-2 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-white/90 backdrop-blur-sm border border-neutral-200 hover:bg-white shadow-lg transition-all"
              aria-label="Previous destination"
            >
              <ChevronLeft className="w-5 h-5 text-neutral-800" />
            </button>

            <button
              onClick={goToNext}
              className="absolute right-2 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-white/90 backdrop-blur-sm border border-neutral-200 hover:bg-white shadow-lg transition-all"
              aria-label="Next destination"
            >
              <ChevronRight className="w-5 h-5 text-neutral-800" />
            </button>

            {/* Mobile Dots Indicator */}
            <div className="flex justify-center gap-2 mt-4">
              {allDestinations.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={`h-2 rounded-full transition-all ${
                    index === currentIndex
                      ? "w-6 bg-[#FF5722]"
                      : "w-2 bg-neutral-300"
                  }`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          </div>
        )}

        {/* DESKTOP HORIZONTAL SCROLL - Shows multiple cards */}
        {!isLoading && allDestinations.length > 0 && (
          <div
            ref={scrollRef}
            className="hidden sm:flex gap-4 sm:gap-6 overflow-x-auto scroll-smooth no-scrollbar pb-3 md:pb-4 -mx-4 sm:-mx-6 px-4 sm:px-6"
          >
            {allDestinations.map((d, index) => (
              <div
                key={d._id || d.slug || index}
                onClick={() => handleDestinationClick(d)}
                className={`group relative min-w-[240px] sm:max-w-[240px] h-[310px] md:min-w-[260px] md:h-[330px]
                       rounded-xl overflow-hidden cursor-pointer shadow-sm hover:shadow-md
                       transition-all duration-300 bg-neutral-100 shrink-0 ${
                         d.isSeeMore ? "border border-neutral-200 flex items-center justify-center bg-neutral-50 hover:bg-neutral-100" : ""
                       }`}
              >
                {d.isSeeMore ? (
                  <div className="text-center">
                    <p className="text-sm md:text-base font-medium text-neutral-800 mb-1">
                      See more
                    </p>
                    <ArrowRight className="w-5 h-5 text-neutral-700 mx-auto" />
                  </div>
                ) : (
                  <>
                    <ImageWithFallback
                      src={d.image || defaultImage}
                      alt={d.name}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.02] transition"
                      fallbackSrc={defaultImage}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>
                    <div className="absolute bottom-0 left-0 p-3.5 md:p-4 w-full">
                      <h3 className="text-base md:text-lg font-semibold text-white">
                        {d.name}
                      </h3>
                      <div className="flex items-center text-gray-200 mt-1 text-xs md:text-sm">
                        <TrendingUp className="w-4 h-4 mr-1 text-white/80" />
                        {formatMentions(d.mentionCount || 0)} Reddit mentions
                      </div>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && allDestinations.length === 0 && (
          <div className="text-center py-20">
            <p className="text-neutral-600">No destinations found</p>
          </div>
        )}
      </div>
    </section>
  );
}
