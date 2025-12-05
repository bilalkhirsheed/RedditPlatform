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
import { X } from 'lucide-react';
import { Separator } from './ui/separator';

// Plain JS arrays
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

export function FilterSidebar({ filters, onFiltersChange, totalResults }) {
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

  return (
    <aside className="space-y-6">
      {/* Results Count */}
      <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
        <div className="text-sm text-gray-600">
          <span className="text-gray-900">{totalResults}</span> results found
        </div>
      </div>

      {/* Filters Card */}
      <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200 space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-gray-900">Filters</h3>
          {hasActiveFilters && (
            <Button
              variant="ghost"
              onClick={clearFilters}
              size="sm"
              className="text-[#FF5722] hover:text-[#F4511E] hover:bg-orange-50 h-auto p-0"
            >
              Clear all
            </Button>
          )}
        </div>

        <Separator />

        {/* Type Filter */}
        <div className="space-y-3">
          <label htmlFor="type-select" className="block text-sm text-gray-700">
            Type
          </label>
          <Select
            value={filters.type}
            onValueChange={(value) => onFiltersChange({ ...filters, type: value })}
          >
            <SelectTrigger id="type-select" className="w-full border-gray-300">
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
          <label htmlFor="aspect-select" className="block text-sm text-gray-700">
            Filter by Aspect
          </label>
          <Select
            value={filters.aspect}
            onValueChange={(value) => onFiltersChange({ ...filters, aspect: value })}
          >
            <SelectTrigger id="aspect-select" className="w-full border-gray-300">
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
          <label htmlFor="sort-select" className="block text-sm text-gray-700">
            Sort By
          </label>
          <Select
            value={filters.sort}
            onValueChange={(value) => onFiltersChange({ ...filters, sort: value })}
          >
            <SelectTrigger id="sort-select" className="w-full border-gray-300">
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
    </aside>
  );
}
