import { Button } from './ui/button';
import { Badge } from './ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from './ui/sheet';
import { SlidersHorizontal } from 'lucide-react';
import { Separator } from './ui/separator';
import { ScrollArea } from './ui/scroll-area';

export function MobileFilterSheet({ filters, onFiltersChange, totalResults }) {
  const entityTypes = ['Hotels', 'Destinations', 'Airlines', 'Activities'];
  const tags = ['Budget', 'Luxury', 'Family-Friendly', 'Solo Travel', 'Pet-Friendly', 'Eco-Conscious'];
  const aspects = ['All Aspects', 'Cleanliness', 'Wi-Fi', 'Service', 'Location', 'Value', 'Safety'];
  const sortOptions = [
    'Reddit Score (High → Low)',
    'Mention Count',
    'Sentiment (High → Low)',
    'Trending (Recency-Weighted)',
    'Alphabetical'
  ];

  const toggleTag = (tag) => {
    const newTags = filters.tags.includes(tag)
      ? filters.tags.filter(t => t !== tag)
      : [...filters.tags, tag];
    onFiltersChange({ ...filters, tags: newTags });
  };

  const clearFilters = () => {
    onFiltersChange({
      ...filters,
      tags: [],
      aspect: 'All Aspects',
      sort: 'Reddit Score (High → Low)'
    });
  };

  const hasActiveFilters = filters.tags.length > 0 || filters.aspect !== 'All Aspects';
  const activeFilterCount = filters.tags.length + (filters.aspect !== 'All Aspects' ? 1 : 0);

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" className="flex-1 border-gray-300">
          <SlidersHorizontal size={16} className="mr-2" aria-hidden="true" />
          Filters
          {hasActiveFilters && (
            <Badge className="ml-2 bg-[#FF5722] text-white hover:bg-[#FF5722]">
              {activeFilterCount}
            </Badge>
          )}
        </Button>
      </SheetTrigger>

      <SheetContent side="left" className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Filters</SheetTitle>
        </SheetHeader>
        
        <ScrollArea className="h-[calc(100vh-8rem)] mt-6">
          <div className="space-y-6 pr-4">
            {/* Results Count */}
            <div className="text-sm text-gray-600">
              <span className="text-gray-900">{totalResults}</span> results found
            </div>

            <Separator />

            {/* Clear Filters */}
            {hasActiveFilters && (
              <>
                <Button
                  variant="ghost"
                  onClick={clearFilters}
                  className="w-full text-[#FF5722] hover:text-[#F4511E] hover:bg-orange-50"
                >
                  Clear all filters
                </Button>
                <Separator />
              </>
            )}

            {/* Type Filter */}
            <div className="space-y-3">
              <label htmlFor="mobile-type-select" className="block text-sm text-gray-700">
                Type
              </label>
              <Select
                value={filters.type}
                onValueChange={(value) => onFiltersChange({ ...filters, type: value })}
              >
                <SelectTrigger id="mobile-type-select" className="w-full border-gray-300">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {entityTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Separator />

            {/* Tags Filter */}
            <div className="space-y-3">
              <label className="block text-sm text-gray-700">Travel Style</label>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => {
                  const isSelected = filters.tags.includes(tag);
                  return (
                    <Badge
                      key={tag}
                      variant={isSelected ? 'default' : 'outline'}
                      className={`cursor-pointer select-none transition-colors ${
                        isSelected 
                          ? 'bg-[#FF5722] hover:bg-[#F4511E] text-white' 
                          : 'hover:bg-gray-100 border-gray-300'
                      }`}
                      onClick={() => toggleTag(tag)}
                      role="checkbox"
                      aria-checked={isSelected}
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          toggleTag(tag);
                        }
                      }}
                    >
                      {tag}
                    </Badge>
                  );
                })}
              </div>
            </div>

            <Separator />

            {/* Aspect Filter */}
            <div className="space-y-3">
              <label htmlFor="mobile-aspect-select" className="block text-sm text-gray-700">
                Filter by Aspect
              </label>
              <Select
                value={filters.aspect}
                onValueChange={(value) => onFiltersChange({ ...filters, aspect: value })}
              >
                <SelectTrigger id="mobile-aspect-select" className="w-full border-gray-300">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {aspects.map((aspect) => (
                    <SelectItem key={aspect} value={aspect}>
                      {aspect}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Separator />

            {/* Sort */}
            <div className="space-y-3">
              <label htmlFor="mobile-sort-select" className="block text-sm text-gray-700">
                Sort By
              </label>
              <Select
                value={filters.sort}
                onValueChange={(value) => onFiltersChange({ ...filters, sort: value })}
              >
                <SelectTrigger id="mobile-sort-select" className="w-full border-gray-300">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {sortOptions.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
