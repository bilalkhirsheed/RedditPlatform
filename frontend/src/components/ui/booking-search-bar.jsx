import { useState, useEffect, useRef } from "react";
import { Search, Building2, Plane, MapPin, Utensils, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { API_ENDPOINTS } from "@/config/api";
import { useNavigate } from "react-router-dom";

// Debug logging
const DEBUG = true;

const BookingSearchBar = ({
  showDropdown = true,
  value = "",
  onChange,
  onSearch,
  onSuggestionSelect,
  placeholder = "Search destinations, hotels, airlines...",
  className,
  enableAutosuggest = true
}) => {
  const navigate = useNavigate();
  const [searchType, setSearchType] = useState("all");
  const [localValue, setLocalValue] = useState(value || "");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const inputRef = useRef(null);
  const suggestionsRef = useRef(null);

  // Handle controlled/uncontrolled component - MUST be defined before any useEffect that uses it
  const searchValue = value !== undefined ? value : localValue;

  // Debug logging
  useEffect(() => {
    if (DEBUG) {
      console.log("[BookingSearchBar] State:", {
        enableAutosuggest,
        searchValue,
        suggestionsCount: suggestions.length,
        showSuggestions,
        isLoadingSuggestions
      });
    }
  }, [enableAutosuggest, searchValue, suggestions.length, showSuggestions, isLoadingSuggestions]);

  // Fetch autocomplete suggestions
  useEffect(() => {
    if (!enableAutosuggest) return;
    
    const query = searchValue.trim();
    if (query.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const fetchSuggestions = async () => {
      setIsLoadingSuggestions(true);
      setShowSuggestions(false); // Hide while loading
      try {
        // Add refresh=true to bypass cache during development
        const url = API_ENDPOINTS.SEARCH.AUTOCOMPLETE(query, 8, true);
        console.log("[Autosuggest] Fetching from:", url);
        const response = await fetch(url);
        
        if (response.ok) {
          const data = await response.json();
          console.log("[Autosuggest] Response:", data);
          const suggestionsList = data.suggestions || [];
          console.log("[Autosuggest] Setting suggestions:", suggestionsList.length, "items");
          console.log("[Autosuggest] Suggestions:", suggestionsList.map(s => s.name));
          setSuggestions(suggestionsList);
          if (suggestionsList.length > 0) {
            setShowSuggestions(true);
            console.log("[Autosuggest] Showing dropdown");
          } else {
            setShowSuggestions(false);
            console.log("[Autosuggest] No suggestions to show");
          }
        } else {
          const errorText = await response.text();
          console.error("[Autosuggest] Response not OK:", response.status, response.statusText, errorText);
          setSuggestions([]);
          setShowSuggestions(false);
        }
      } catch (error) {
        console.error("[Autosuggest] Error fetching suggestions:", error);
        setSuggestions([]);
        setShowSuggestions(false);
      } finally {
        setIsLoadingSuggestions(false);
      }
    };

    const debounceTimer = setTimeout(fetchSuggestions, 300);
    return () => clearTimeout(debounceTimer);
  }, [searchValue, enableAutosuggest]);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!showSuggestions || suggestions.length === 0) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => 
          prev < suggestions.length - 1 ? prev + 1 : prev
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : -1));
      } else if (e.key === "Enter" && selectedIndex >= 0) {
        e.preventDefault();
        handleSelectSuggestion(suggestions[selectedIndex]);
      } else if (e.key === "Escape") {
        setShowSuggestions(false);
        setSelectedIndex(-1);
      }
    };

    if (showSuggestions) {
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }
  }, [showSuggestions, suggestions, selectedIndex]);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(e.target) &&
        inputRef.current &&
        !inputRef.current.contains(e.target)
      ) {
        setShowSuggestions(false);
      }
    };

    if (showSuggestions) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [showSuggestions]);

  const handleChange = (e) => {
    const newValue = e.target.value;
    setSelectedIndex(-1);
    if (onChange) {
      onChange(newValue);
    } else {
      setLocalValue(newValue);
    }
  };

  const handleSelectSuggestion = (suggestion) => {
    const newValue = suggestion.name;
    if (onChange) {
      onChange(newValue);
    } else {
      setLocalValue(newValue);
    }
    setShowSuggestions(false);
    setSelectedIndex(-1);
    
    // If custom suggestion handler is provided, use it
    if (onSuggestionSelect) {
      onSuggestionSelect(suggestion);
    } 
    // If onSearch callback is provided, use it (for Categories page to update search)
    else if (onSearch) {
      onSearch(newValue, searchType);
    } 
    // Otherwise, navigate to entity page if slug is available
    else if (suggestion.slug) {
      navigate(`/Listing/${suggestion.slug}`);
    }
  };

  const handleSearch = () => {
    if (onSearch) {
      onSearch(searchValue, searchType);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const handleClear = () => {
    if (onChange) {
      onChange("");
    } else {
      setLocalValue("");
    }
  };

  const searchOptions = [
    { value: "all", label: "All", icon: <Search className="h-4 w-4" /> },
    {
      value: "hotels",
      label: "Hotels",
      icon: <Building2 className="h-4 w-4" />,
    },
    {
      value: "airlines",
      label: "Airlines",
      icon: <Plane className="h-4 w-4" />,
    },
    {
      value: "activities",
      label: "Activities",
      icon: <Utensils className="h-4 w-4" />,
    },
  ];

  return (
    <div className={cn("w-full max-w-4xl mx-auto px-2 sm:px-4", className)}>
      <div className="flex flex-col gap-4 relative">
        {/* Entire Search Bar Container */}
        <div
          className="
            flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-2 
            rounded-xl border border-black/10 
            bg-white/30 backdrop-blur-md px-3 sm:px-4 py-2 sm:py-2
            transition-all 
            focus-within:border-primary/40 focus-within:shadow-md
          "
        >
          {/* Search Icon + Input */}
          <div className="flex-1 relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 sm:h-5 sm:w-5 text-black/40 z-10" />
            <Input
              ref={inputRef}
              type="text"
              value={searchValue}
              onChange={handleChange}
              onKeyPress={handleKeyPress}
              onFocus={() => {
                if (suggestions.length > 0 && searchValue.trim().length >= 2) {
                  setShowSuggestions(true);
                }
              }}
              className="
                pl-9 sm:pl-10 pr-9 sm:pr-9 h-11 sm:h-12 border-none bg-transparent
                text-sm sm:text-base text-slate-800 placeholder:text-slate-600
                focus:ring-0 focus-visible:ring-0 focus:outline-none
              "
              placeholder={placeholder}
            />
            {isLoadingSuggestions && searchValue.trim().length >= 2 && (
              <div className="absolute right-10 top-1/2 -translate-y-1/2">
                <Loader2 className="h-4 w-4 sm:h-5 sm:w-5 text-black/40 animate-spin" />
              </div>
            )}
            {searchValue && !isLoadingSuggestions && (
              <button
                onClick={handleClear}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-black/40 hover:text-black/60 transition-colors z-10"
                aria-label="Clear search"
              >
                <X className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>
            )}
          </div>

          {showDropdown && (
            <>
              <div className="hidden sm:block h-8 w-px bg-black/10" />
              <div className="block sm:hidden w-full h-px bg-black/10" />
            </>
          )}

          {/* Dropdown */}
          {showDropdown && (
            <Select value={searchType} onValueChange={setSearchType}>
              <SelectTrigger
                className="
                  h-11 sm:h-12 w-full sm:w-36 bg-transparent border-none
                  text-sm sm:text-base text-slate-700 focus:ring-0 focus-visible:ring-0
                "
              >
                <SelectValue placeholder="All" />
              </SelectTrigger>
              <SelectContent>
                {searchOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    <div className="flex items-center gap-2">
                      {option.icon}
                      {option.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {/* Search Button */}
          <Button
            onClick={handleSearch}
            className="
              h-11 sm:h-12 px-4 sm:px-6 rounded-lg font-semibold text-white text-sm sm:text-base
              bg-black/80 hover:bg-black transition-all shrink-0 w-full sm:w-auto
            "
          >
            <Search className="h-4 w-4 sm:h-5 sm:w-5 mr-2" />
            <span className="hidden sm:inline">Search</span>
            <span className="sm:hidden">Search</span>
          </Button>
        </div>
        
        {/* Autosuggestion Dropdown - Positioned below the entire search bar */}
        {enableAutosuggest && showSuggestions && suggestions.length > 0 && (
          <div
            ref={suggestionsRef}
            className="absolute top-full left-2 sm:left-4 right-2 sm:right-4 mt-2 bg-white border-2 border-primary/20 rounded-xl shadow-2xl z-[9999] max-h-80 overflow-y-auto"
            style={{ 
              display: 'block',
              visibility: 'visible',
              opacity: 1
            }}
          >
            {DEBUG && console.log("[Autosuggest] Rendering dropdown with", suggestions.length, "suggestions:", suggestions.map(s => s.name))}
            {suggestions.map((suggestion, index) => (
              <button
                key={`${suggestion.slug || suggestion.name}-${index}`}
                onClick={() => handleSelectSuggestion(suggestion)}
                className={cn(
                  "w-full px-4 py-3 text-left hover:bg-primary/5 transition-colors flex items-center gap-3 border-b border-border last:border-b-0",
                  selectedIndex === index && "bg-primary/10"
                )}
                onMouseEnter={() => setSelectedIndex(index)}
              >
                <div className="flex-shrink-0">
                  {suggestion.category === "hotel" && <Building2 className="h-5 w-5 text-primary" />}
                  {suggestion.category === "airline" && <Plane className="h-5 w-5 text-primary" />}
                  {suggestion.category === "activity" && <Utensils className="h-5 w-5 text-primary" />}
                  {(!suggestion.category || suggestion.category === "destination") && <MapPin className="h-5 w-5 text-primary" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-foreground truncate">
                    {suggestion.name}
                  </div>
                  {(suggestion.city || suggestion.country) && (
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {[suggestion.city, suggestion.country].filter(Boolean).join(", ")}
                    </div>
                  )}
                </div>
                {suggestion.category && (
                  <div className="flex-shrink-0">
                    <span className="px-2 py-1 text-xs bg-primary/10 text-primary rounded-md font-medium capitalize">
                      {suggestion.category}
                    </span>
                  </div>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingSearchBar;
