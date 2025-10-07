
import { useState } from 'react';
import { Search, Filter, X, SlidersHorizontal } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface ContactSearchProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  sortBy: string;
  onSortChange: (sortBy: string) => void;
  filters: {
    gender: string;
    hasBirthday: boolean | null;
    hasPhone: boolean | null;
    location: string;
  };
  onFiltersChange: (filters: any) => void;
  totalContacts: number;
  filteredCount: number;
}

const ContactSearch = ({
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  filters,
  onFiltersChange,
  totalContacts,
  filteredCount
}: ContactSearchProps) => {
  const [showFilters, setShowFilters] = useState(false);

  const clearFilters = () => {
    onFiltersChange({
      gender: '',
      hasBirthday: null,
      hasPhone: null,
      location: ''
    });
    onSearchChange('');
  };

  const hasActiveFilters = searchQuery || filters.gender || filters.hasBirthday !== null || 
    filters.hasPhone !== null || filters.location;

  return (
    <div className="space-y-3">
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search contacts by name, phone, location..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10 pr-10"
        />
        {searchQuery && (
          <button
            onClick={() => onSearchChange('')}
            className="absolute right-3 top-1/2 transform -translate-y-1/2"
          >
            <X className="h-4 w-4 text-muted-foreground hover:text-foreground" />
          </button>
        )}
      </div>

      {/* Sort and Filter Controls */}
      <div className="flex flex-wrap gap-2 items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          {/* Sort Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-8">
                <SlidersHorizontal className="h-3 w-3 mr-1" />
                Sort: {sortBy === 'name-asc' ? 'A-Z' : sortBy === 'name-desc' ? 'Z-A' : 
                      sortBy === 'birthday' ? 'Birthday' : 'Recent'}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="bg-background border border-border shadow-md">
              <DropdownMenuLabel>Sort by</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onSortChange('name-asc')}>
                Name (A-Z)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onSortChange('name-desc')}>
                Name (Z-A)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onSortChange('birthday')}>
                Birthday (Upcoming)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onSortChange('recent')}>
                Recently Added
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Filter Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-8">
                <Filter className="h-3 w-3 mr-1" />
                Filter
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="bg-background border border-border shadow-md w-48">
              <DropdownMenuLabel>Filter by</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onFiltersChange({...filters, hasBirthday: true})}>
                Has Birthday
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onFiltersChange({...filters, hasBirthday: false})}>
                No Birthday
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onFiltersChange({...filters, hasPhone: true})}>
                Has Phone
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onFiltersChange({...filters, hasPhone: false})}>
                No Phone
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onFiltersChange({...filters, gender: 'Male'})}>
                Male
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onFiltersChange({...filters, gender: 'Female'})}>
                Female
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Results Count and Clear */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>{filteredCount} of {totalContacts} contacts</span>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters} className="h-6 px-2">
              Clear all
            </Button>
          )}
        </div>
      </div>

      {/* Active Filter Tags */}
      {hasActiveFilters && (
        <div className="flex flex-wrap gap-2">
          {searchQuery && (
            <div className="bg-primary/10 text-primary text-xs px-2 py-1 rounded-md flex items-center gap-1">
              Search: "{searchQuery}"
              <button onClick={() => onSearchChange('')}>
                <X className="h-3 w-3" />
              </button>
            </div>
          )}
          {filters.gender && (
            <div className="bg-secondary text-secondary-foreground text-xs px-2 py-1 rounded-md flex items-center gap-1">
              Gender: {filters.gender}
              <button onClick={() => onFiltersChange({...filters, gender: ''})}>
                <X className="h-3 w-3" />
              </button>
            </div>
          )}
          {filters.hasBirthday !== null && (
            <div className="bg-secondary text-secondary-foreground text-xs px-2 py-1 rounded-md flex items-center gap-1">
              {filters.hasBirthday ? 'Has Birthday' : 'No Birthday'}
              <button onClick={() => onFiltersChange({...filters, hasBirthday: null})}>
                <X className="h-3 w-3" />
              </button>
            </div>
          )}
          {filters.hasPhone !== null && (
            <div className="bg-secondary text-secondary-foreground text-xs px-2 py-1 rounded-md flex items-center gap-1">
              {filters.hasPhone ? 'Has Phone' : 'No Phone'}
              <button onClick={() => onFiltersChange({...filters, hasPhone: null})}>
                <X className="h-3 w-3" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ContactSearch;
