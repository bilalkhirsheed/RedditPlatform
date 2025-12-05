import React, { useState, useEffect } from "react";

const ERROR_IMG_SRC =
  "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODgiIGhlaWdodD0iODgiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgc3Ryb2tlPSIjMDAwIiBzdHJva2UtbGluZWpvaW49InJvdW5kIiBvcGFjaXR5PSIuMyIgZmlsbD0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIzLjciPjxyZWN0IHg9IjE2IiB5PSIxNiIgd2lkdGg9IjU2IiBoZWlnaHQ9IjU2IiByeD0iNiIvPjxwYXRoIGQ9Im0xNiA1OCAxNi0xOCAzMiAzMiIvPjxjaXJjbGUgY3g9IjUzIiBjeT0iMzUiIHI9IjciLz48L3N2Zz4KCg==";

export function ImageWithFallback(props) {
  const [didError, setDidError] = useState(false);
  const [currentSrc, setCurrentSrc] = useState(props.src);
  const [triedFallback, setTriedFallback] = useState(false);

  const handleError = (e) => {
    // Try fallbackSrc if provided and not already tried
    if (props.fallbackSrc && !triedFallback && currentSrc !== props.fallbackSrc) {
      console.log('[ImageWithFallback] Image failed, trying fallback:', props.fallbackSrc);
      setCurrentSrc(props.fallbackSrc);
      setTriedFallback(true);
      setDidError(false); // Reset error state to try fallback
    } else {
      // Both original and fallback failed
      console.warn('[ImageWithFallback] All image sources failed for:', props.src);
      setDidError(true);
    }
  };

  // Update currentSrc when src prop changes
  useEffect(() => {
    if (props.src !== currentSrc) {
      setCurrentSrc(props.src);
      setDidError(false);
      setTriedFallback(false);
    }
  }, [props.src, currentSrc]);

  // Extract fallbackSrc and crossOrigin from rest props to prevent them from being passed to DOM
  const { src, alt, style, className, fallbackSrc, crossOrigin, ...rest } = props;

  // Use fallbackSrc if currentSrc is empty or null
  const imageSrc = currentSrc || fallbackSrc || ERROR_IMG_SRC;

  // Only use crossOrigin for same-origin images or when explicitly provided
  // Google Places API images don't support CORS, so don't add crossOrigin
  // Unsplash images also don't need crossOrigin
  const shouldUseCrossOrigin = crossOrigin && 
    !imageSrc?.includes('maps.googleapis.com') && 
    !imageSrc?.includes('unsplash.com');

  return didError ? (
    <div
      className={`inline-block bg-gray-100 text-center align-middle ${
        className || ""
      }`}
      style={style}
    >
      <div className="flex items-center justify-center w-full h-full">
        <img
          src={fallbackSrc || ERROR_IMG_SRC}
          alt={alt || "Error loading image"}
          {...rest}
          data-original-url={src}
        />
      </div>
    </div>
  ) : (
    <img
      src={imageSrc}
      alt={alt}
      className={className}
      style={style}
      {...rest}
      onError={handleError}
      {...(shouldUseCrossOrigin && { crossOrigin })}
    />
  );
}
