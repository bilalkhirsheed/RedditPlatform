import { Search, Filter } from 'lucide-react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';

export function HeroSearchBar({ selectedType = 'Hotels', onTypeChange }) {
  const entityTypes = ['Hotels', 'Destinations', 'Airlines', 'Activities'];

  return (
    <div className="relative max-w-2xl mx-auto">
      <div className="bg-white/95 backdrop-blur-sm rounded-lg shadow-lg p-2 flex items-center gap-2">
        <div className="flex-1 flex items-center gap-2 pl-2">
          <Search 
            className="text-gray-400" 
            size={20}
            aria-hidden="true"
          />
          <Input
            type="search"
            placeholder="Search destinations, hotels, airlines, activities…"
            className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0 bg-transparent"
            aria-label="Search destinations, hotels, airlines"
          />
        </div>
        
        <div className="flex items-center gap-2 border-l pl-2">
          <Filter size={16} className="text-gray-400" aria-hidden="true" />
          <Select value={selectedType} onValueChange={(value) => onTypeChange?.(value)}>
            <SelectTrigger className="w-24 border-0 focus:ring-0 bg-transparent">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All</SelectItem>
              {entityTypes.map((type) => (
                <SelectItem key={type} value={type}>
                  {type}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button className="bg-gray-900 hover:bg-gray-800 text-white px-6">
          Search
        </Button>
      </div>
    </div>
  );
}
