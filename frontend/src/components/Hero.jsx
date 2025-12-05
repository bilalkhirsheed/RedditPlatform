import { useState } from "react";
import { useNavigate } from "react-router-dom";
import BookingSearchBar from "./ui/booking-search-bar";
import heroBackground from "@/assets/hero-background.jpg";

const Hero = () => {
  const navigate = useNavigate();
  const [searchValue, setSearchValue] = useState("");

  const handleSearch = (query, searchType) => {
    if (!query || !query.trim()) return;
    
    // Navigate to Categories page with search query
    navigate(`/Categories?search=${encodeURIComponent(query.trim())}`);
  };

  const handleSuggestionSelect = (suggestion) => {
    // If suggestion has a slug, navigate to entity page
    // Otherwise, navigate to Categories with search query
    if (suggestion.slug) {
      navigate(`/Listing/${suggestion.slug}`);
    } else {
      navigate(`/Categories?search=${encodeURIComponent(suggestion.name)}`);
    }
  };

  return (
    <section className="relative -mt-20 min-h-[600px] md:min-h-[700px] flex items-center justify-center overflow-hidden bg-warm-sand">
      
      {/* Background Image with Overlay */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${heroBackground})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/10 to-black/20" />
      </div>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 md:py-20">
        <div className="max-w-4xl mx-auto text-center">
          
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 sm:mb-6 leading-tight bg-gradient-to-t from-primary to-amber-600 bg-clip-text text-transparent px-2">
            Explore the World With Reddit's Travel Wisdom
          </h1>
          <p className="text-base sm:text-lg text-muted max-w-2xl mx-auto px-2 mb-6 sm:mb-8">
            Data-driven travel insights from real Reddit discussions — all in one place.
          </p>


          {/* Search Bar */}
          <div className="mx-auto max-w-5xl px-2">
            <BookingSearchBar 
              className="bg-white shadow-md rounded-xl border border-warm-sand"
              value={searchValue}
              onChange={setSearchValue}
              onSearch={handleSearch}
              onSuggestionSelect={handleSuggestionSelect}
              enableAutosuggest={true}
              placeholder="Search destinations, hotels, airlines..."
            />
          </div>

        </div>
      </div>
    </section>
  );
};

export default Hero;
