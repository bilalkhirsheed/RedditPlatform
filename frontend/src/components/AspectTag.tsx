import { AspectRating } from '../types';
import { Star } from 'lucide-react';

interface AspectTagProps {
  aspect: AspectRating;
}

export function AspectTag({ aspect }: AspectTagProps) {
  const fullStars = Math.floor(aspect.rating);
  const hasHalfStar = aspect.rating % 1 !== 0;
  
  return (
    <div className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 rounded-md">
      <span aria-hidden="true">{aspect.icon}</span>
      <span className="text-sm">{aspect.aspect}:</span>
      <div className="flex items-center gap-0.5" role="img" aria-label={`${aspect.rating} out of 5 stars`}>
        {[...Array(fullStars)].map((_, i) => (
          <Star key={i} size={12} className="fill-yellow-400 text-yellow-400" aria-hidden="true" />
        ))}
        {hasHalfStar && (
          <Star size={12} className="fill-yellow-400 text-yellow-400" style={{ clipPath: 'inset(0 50% 0 0)' }} aria-hidden="true" />
        )}
        {[...Array(5 - Math.ceil(aspect.rating))].map((_, i) => (
          <Star key={`empty-${i}`} size={12} className="text-gray-300" aria-hidden="true" />
        ))}
      </div>
    </div>
  );
}
