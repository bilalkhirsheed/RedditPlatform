import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Star, Loader2, MapPin, Globe, MessageSquare, ThumbsUp, Calendar, Users, TrendingUp, Tag } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { API_ENDPOINTS } from "@/config/api";
import { useQuery } from "@tanstack/react-query";
import { ImageWithFallback } from "@/components/ImageWithFallback";

// Fallback image
const defaultImage = "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1200&h=800&fit=crop";

// Fetch entity by slug
const fetchEntity = async (slug) => {
  const response = await fetch(API_ENDPOINTS.ENTITIES.DETAIL(slug));
  if (!response.ok) {
    if (response.status === 404) {
      throw new Error("Entity not found");
    }
    throw new Error("Failed to fetch entity");
  }
  return response.json();
};

// Fetch reviews for entity (positive reviews)
const fetchReviews = async (slug) => {
  const response = await fetch(`${API_ENDPOINTS.ENTITIES.REVIEWS(slug)}?sentiment=positive&sort=recent&page=1`);
  if (!response.ok) {
    // If reviews endpoint fails, return empty array instead of throwing
    return { reviews: [], page: 1, pageSize: 20 };
  }
  return response.json();
};

const ListingPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const { data: entity, isLoading, error } = useQuery({
    queryKey: ["entity", id],
    queryFn: () => fetchEntity(id),
    staleTime: 60000, // Cache for 1 minute
  });

  // Fetch reviews
  const { data: reviewsData, isLoading: reviewsLoading } = useQuery({
    queryKey: ["reviews", id, "positive"],
    queryFn: () => fetchReviews(id),
    enabled: !!entity, // Only fetch reviews if entity is loaded
    staleTime: 300000, // Cache for 5 minutes
  });

  const reviews = reviewsData?.reviews || [];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Loading entity details...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !entity) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <p className="text-lg font-semibold mb-2">Entity not found</p>
            <p className="text-muted-foreground mb-4">The entity you're looking for doesn't exist.</p>
            <button
              onClick={() => navigate("/Categories")}
              className="text-primary hover:underline"
            >
              Browse all entities
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // Format entity type for display
  const getDisplayType = () => {
    const typeMap = {
      "destination": "Destination",
      "hotel": "Hotel",
      "airline": "Airline",
      "activity": "Activity",
      "cruise": "Cruise"
    };
    return typeMap[entity.category] || entity.type || "Entity";
  };

  // Get Google Maps link
  const getGoogleMapsLink = () => {
    if (entity.externalIds?.googlePlaces) {
      return `https://www.google.com/maps/place/?q=place_id:${entity.externalIds.googlePlaces}`;
    }
    if (entity.coordinates?.lat && entity.coordinates?.lng) {
      return `https://www.google.com/maps?q=${entity.coordinates.lat},${entity.coordinates.lng}`;
    }
    if (entity.geo) {
      return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(entity.geo)}`;
    }
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(entity.name)}`;
  };

  // Get Booking.com link
  const getBookingLink = () => {
    if (entity.externalIds?.bookingCom) {
      return `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(entity.name)}`;
    }
    return `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(entity.name)}`;
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      {/* Hero / Main Section */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col md:flex-row gap-10">
        {/* Left: Image */}
        <div className="flex-1">
          <div className="w-full rounded-2xl overflow-hidden shadow-lg">
            <ImageWithFallback
              src={entity.image || defaultImage}
              alt={entity.name}
              className="w-full h-full object-cover"
              fallbackSrc={defaultImage}
            />
          </div>
        </div>

        {/* Right: Info & CTA */}
        <div className="flex-1 flex flex-col gap-6">
          <button
            className="flex items-center text-primary hover:underline mb-2 w-fit"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="w-5 h-5 mr-2" /> Back
          </button>

          <div>
            <span className="inline-block px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium mb-3">
              {getDisplayType()}
            </span>
            <h1 className="text-4xl md:text-5xl font-bold">{entity.name}</h1>
            {entity.geo && (
              <div className="flex items-center text-muted-foreground mt-2">
                <MapPin className="w-4 h-4 mr-1" />
                <span>{entity.geo}</span>
              </div>
            )}
          </div>

          <p className="text-muted-foreground text-lg">
            {entity.geo || entity.city || entity.country || `${entity.name} - A popular travel destination based on Reddit recommendations`}
          </p>

          <div className="flex gap-4 flex-wrap">
            {entity.tags?.map((tag, i) => (
              <span key={i} className="bg-primary/20 text-primary px-3 py-1 rounded-full text-sm">
                #{tag}
              </span>
            ))}
          </div>

          {/* Key Info */}
          <div className="grid grid-cols-3 gap-4 mt-4">
            <div className="bg-card p-4 rounded-xl shadow-md text-center">
              <h3 className="font-semibold mb-1 text-sm text-muted-foreground">Reddit Score</h3>
              <p className="text-2xl font-bold text-foreground">{Math.round(entity.redditScore || 0)}</p>
            </div>
            <div className="bg-card p-4 rounded-xl shadow-md text-center">
              <h3 className="font-semibold mb-1 text-sm text-muted-foreground">Mentions</h3>
              <p className="text-2xl font-bold text-foreground">{entity.mentionCount || 0}+</p>
            </div>
            <div className="bg-card p-4 rounded-xl shadow-md text-center">
              <h3 className="font-semibold mb-1 text-sm text-muted-foreground">Unique Users</h3>
              <p className="text-2xl font-bold text-foreground">{entity.uniqueUsers || 0}</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 mt-6">
            <a
              href={getBookingLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-block bg-primary text-primary-foreground font-semibold py-4 px-8 rounded-xl shadow-lg hover:bg-primary/90 transition text-center"
            >
              Book on Booking.com
            </a>
            <a
              href={getGoogleMapsLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 px-6 py-4 bg-card border border-border rounded-xl hover:bg-muted transition"
            >
              <MapPin className="w-5 h-5" />
              <span>View on Map</span>
            </a>
          </div>
        </div>
      </section>

      {/* Detailed Description / Overview */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h2 className="text-3xl md:text-4xl font-bold mb-2 text-foreground">Overview</h2>
            <div className="h-1 w-20 bg-primary rounded-full"></div>
          </div>

          {/* Main Description */}
          <div className="bg-card border border-border rounded-2xl p-8 mb-8 shadow-sm">
            <p className="text-lg text-muted-foreground leading-relaxed mb-6">
              {entity.name} is a popular travel destination based on <strong className="text-foreground font-semibold">{entity.mentionCount || 0}</strong> mentions 
              from <strong className="text-foreground font-semibold">{entity.uniqueUsers || 0}</strong> unique Reddit users. 
              It has a Reddit Score of <strong className="text-foreground font-semibold">{Math.round(entity.redditScore || 0)}</strong>, 
              indicating strong community recommendations.
            </p>

            {/* Information Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Location */}
              {entity.geo && (
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                    <MapPin className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">Location</h3>
                    <p className="text-muted-foreground">
                      {entity.geo}
                      {entity.city && entity.country && `, ${entity.city}, ${entity.country}`}
                    </p>
                  </div>
                </div>
              )}

              {/* Category/Type */}
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Tag className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">Category</h3>
                  <p className="text-muted-foreground capitalize">{getDisplayType()}</p>
                </div>
              </div>

              {/* Reddit Score */}
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">Reddit Score</h3>
                  <p className="text-muted-foreground">{Math.round(entity.redditScore || 0)}</p>
                </div>
              </div>

              {/* Last Mention */}
              {entity.lastMention && (
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Calendar className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">Last Mentioned</h3>
                    <p className="text-muted-foreground">
                      {new Date(entity.lastMention).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Tags */}
            {entity.tags && entity.tags.length > 0 && (
              <div className="mt-8 pt-6 border-t border-border">
                <div className="flex items-center gap-2 mb-4">
                  <Tag className="w-5 h-5 text-primary" />
                  <h3 className="font-semibold text-foreground">Tags</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {entity.tags.map((tag, i) => (
                    <span
                      key={i}
                      className="px-4 py-2 bg-primary/10 text-primary rounded-lg text-sm font-medium border border-primary/20"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Reviews Section */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <div className="flex items-center gap-4 mb-2">
              <MessageSquare className="w-8 h-8 text-primary" />
              <h2 className="text-3xl md:text-4xl font-bold text-foreground">Reviews</h2>
              {reviews.length > 0 && (
                <span className="px-4 py-1.5 bg-primary/10 text-primary rounded-full text-sm font-medium">
                  {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
                </span>
              )}
            </div>
            <div className="h-1 w-20 bg-primary rounded-full ml-12"></div>
          </div>

          {reviewsLoading ? (
            <div className="flex items-center justify-center py-16 bg-card border border-border rounded-2xl">
              <Loader2 className="h-8 w-8 animate-spin text-primary mr-4" />
              <p className="text-muted-foreground text-lg">Loading reviews...</p>
            </div>
          ) : reviews.length > 0 ? (
            <div className="space-y-6">
              {reviews.map((review, index) => (
                <div
                  key={review._id || index}
                  className="bg-card border border-border rounded-2xl p-8 shadow-sm hover:shadow-md transition-all duration-300"
                >
                  {/* Review Header */}
                  <div className="flex items-start justify-between mb-6">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="flex-shrink-0 w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center">
                        <MessageSquare className="w-7 h-7 text-primary" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-bold text-lg text-foreground">
                            {review.author || "Anonymous"}
                          </h3>
                          {review.aspect && (
                            <span className="px-3 py-1 bg-muted text-muted-foreground rounded-lg text-xs font-medium capitalize">
                              {review.aspect}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Calendar className="w-4 h-4" />
                          <span>
                            {review.createdAt
                              ? new Date(review.createdAt).toLocaleDateString("en-US", {
                                  year: "numeric",
                                  month: "long",
                                  day: "numeric",
                                })
                              : "Recently"}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 px-4 py-2 bg-green-50 rounded-lg border border-green-200">
                      <Star className="w-5 h-5 text-green-600 fill-current" />
                      <span className="text-sm font-semibold text-green-700">Positive</span>
                    </div>
                  </div>

                  {/* Review Text */}
                  <div>
                    <p className="text-muted-foreground leading-relaxed text-base">
                      {review.text || "No review text available."}
                    </p>
                  </div>

                  {/* Review Footer */}
                  <div className="mt-6 pt-6 border-t border-border flex items-center justify-end">
                    <div className="flex items-center gap-2 text-green-600">
                      <ThumbsUp className="w-5 h-5" />
                      <span className="text-sm font-medium">Positive Review</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-card border border-border rounded-2xl">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                <MessageSquare className="w-8 h-8 text-muted-foreground opacity-50" />
              </div>
              <p className="text-foreground text-lg font-semibold mb-2">No reviews yet</p>
              <p className="text-muted-foreground">
                Check back later for reviews from Reddit users.
              </p>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default ListingPage;
