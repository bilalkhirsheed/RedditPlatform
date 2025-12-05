import { useState } from 'react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog';
import { SlidersHorizontal, X } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';

// These were TS typed arrays — now plain JS arrays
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

export function FilterBar({ filters, onFiltersChange, totalResults }) {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const toggleTag = (tag) => {
    const newTags = filters.tags.includes(tag)
      ? filters.tags.filter((t) => t !== tag)
      : [...filters.tags, tag];

    onFiltersChange({ ...filters, tags: newTags });
  };

  const clearFilters = () => {
    onFiltersChange({
      ...filters,
      tags: [],
      aspect: 'All Aspects',
      sort: 'Reddit Score (High → Low)',
    });
  };

  const hasActiveFilters =
    filters.tags.length > 0 || filters.aspect !== 'All Aspects';

  const FiltersContent = () => (
    <div className="space-y-4">
      <div>
        <label htmlFor="type-select" className="block text-sm mb-2">
          Type
        </label>

        <Select
          value={filters.type}
          onValueChange={(value) => onFiltersChange({ ...filters, type: value })}
        >
          <SelectTrigger id="type-select" className="w-full">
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

      <div>
        <label className="block text-sm mb-2">Tags</label>

        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => {
            const isSelected = filters.tags.includes(tag);

            return (
              <Badge
                key={tag}
                variant={isSelected ? 'default' : 'outline'}
                className={`cursor-pointer select-none ${
                  isSelected
                    ? 'bg-[#FF5722] hover:bg-[#F4511E]'
                    : 'hover:bg-gray-100'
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

      <div>
        <label htmlFor="aspect-select" className="block text-sm mb-2">
          Aspect Filter
        </label>

        <Select
          value={filters.aspect}
          onValueChange={(value) => onFiltersChange({ ...filters, aspect: value })}
        >
          <SelectTrigger id="aspect-select" className="w-full">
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

      <div>
        <label htmlFor="sort-select" className="block text-sm mb-2">
          Sort By
        </label>

        <Select
          value={filters.sort}
          onValueChange={(value) => onFiltersChange({ ...filters, sort: value })}
        >
          <SelectTrigger id="sort-select" className="w-full">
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

      {hasActiveFilters && (
        <Button
          variant="ghost"
          onClick={clearFilters}
          className="w-full text-[#FF5722] hover:text-[#F4511E] hover:bg-orange-50"
        >
          <X size={16} className="mr-1" aria-hidden="true" />
          Clear Filters
        </Button>
      )}
    </div>
  );

  return (
    <div className="bg-white border-b shadow-sm">
      <div className="container mx-auto px-4 py-4">
        {/* Mobile Filters */}
        <div className="lg:hidden flex items-center justify-between gap-4">
          <Dialog open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="flex-1 border-gray-300">
                <SlidersHorizontal size={16} className="mr-2" aria-hidden="true" />
                Filters
                {hasActiveFilters && (
                  <Badge variant="secondary" className="ml-2 bg-[#FF5722] text-white">
                    {filters.tags.length +
                      (filters.aspect !== 'All Aspects' ? 1 : 0)}
                  </Badge>
                )}
              </Button>
            </DialogTrigger>

            <DialogContent className="max-h-[90vh]">
              <DialogHeader>
                <DialogTitle>Filters</DialogTitle>
              </DialogHeader>

              <ScrollArea className="max-h-[calc(90vh-8rem)]">
                <div className="pr-4">
                  <FiltersContent />
                </div>
              </ScrollArea>
            </DialogContent>
          </Dialog>

          <div className="text-sm text-gray-600 whitespace-nowrap">
            {totalResults} results
          </div>
        </div>

        {/* Desktop Filters */}
        <div className="hidden lg:flex items-center gap-4 flex-wrap">
          {/* Type */}
          <div className="w-40">
            <Select
              value={filters.type}
              onValueChange={(value) => onFiltersChange({ ...filters, type: value })}
            >
              <SelectTrigger id="type-select-desktop" aria-label="Filter by type" className="border-gray-300">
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

          {/* Tags */}
          <div className="flex-1 flex gap-2 overflow-x-auto pb-1">
            {tags.map((tag) => {
              const isSelected = filters.tags.includes(tag);

              return (
                <Badge
                  key={tag}
                  variant={isSelected ? 'default' : 'outline'}
                  className={`cursor-pointer select-none whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#FF5722] hover:bg-[#F4511E]'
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

          {/* Aspect */}
          <div className="w-48">
            <Select
              value={filters.aspect}
              onValueChange={(value) => onFiltersChange({ ...filters, aspect: value })}
            >
              <SelectTrigger id="aspect-select-desktop" aria-label="Filter by aspect" className="border-gray-300">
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

          {/* Sort */}
          <div className="w-56">
            <Select
              value={filters.sort}
              onValueChange={(value) => onFiltersChange({ ...filters, sort: value })}
            >
              <SelectTrigger id="sort-select-desktop" aria-label="Sort results" className="border-gray-300">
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

          {/* Clear */}
          {hasActiveFilters && (
            <Button
              variant="ghost"
              onClick={clearFilters}
              size="sm"
              className="text-[#FF5722] hover:text-[#F4511E] hover:bg-orange-50"
            >
              Clear Filters
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
