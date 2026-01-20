import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/api/apiClient';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Search, SlidersHorizontal, X, MapPin, Home, User } from 'lucide-react';

const DHA_LOCATIONS = [
  "DHA Phase 1", "DHA Phase 2", "DHA Phase 2 Extension", "DHA Phase 3",
  "DHA Phase 4", "DHA Phase 5", "DHA Phase 6", "DHA Phase 7",
  "DHA Phase 7 Extension", "DHA Phase 8", "DHA City Karachi",
  "Creek Vista", "Emaar Crescent Bay", "Defence View",
  "Bukhari Commercial", "Khayaban-e-Shahbaz", "Saba Commercial",
  "Badar Commercial", "Ittehad Commercial", "Zamzama Commercial",
  "Sehar Commercial", "Tauheed Commercial",
  "Khayaban-e-Ittehad", "Khayaban-e-Hafiz", "Khayaban-e-Bahria",
  "Khayaban-e-Shamsheer", "26th Street", "Abdul Sattar Edhi Avenue"
];

const AMENITIES_LIST = [
  "Swimming Pool", "Gym", "Garden", "Parking", "Security",
  "Generator Backup", "CCTV", "Servant Quarter", "Central AC",
  "Elevator", "Water Bore", "Store Room", "Balcony"
];

export default function SearchFilters({ filters, setFilters, onSearch, onReset }) {
  const [sheetOpen, setSheetOpen] = useState(false);
  
  const { data: agents = [] } = useQuery({
    queryKey: ['agents-filter'],
    queryFn: () => apiClient.entities.Agent.list('-featured', 100)
  });

  const handleChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const toggleAmenity = (amenity) => {
    const current = filters.amenities || [];
    const updated = current.includes(amenity)
      ? current.filter(a => a !== amenity)
      : [...current, amenity];
    handleChange('amenities', updated);
  };

  const activeFiltersCount = () => {
    let count = 0;
    if (filters.min_price) count++;
    if (filters.max_price) count++;
    if (filters.min_area) count++;
    if (filters.max_area) count++;
    if (filters.bathrooms) count++;
    if (filters.amenities?.length) count++;
    return count;
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
      <div className="flex flex-wrap gap-4 items-end">
        {/* Listing Type */}
        <div className="flex gap-2">
          <Button
            onClick={() => handleChange('listing_type', 'sale')}
            className={`rounded-full px-5 ${filters.listing_type === 'sale' 
              ? 'bg-[#1a365d] text-white' 
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            Buy
          </Button>
          <Button
            onClick={() => handleChange('listing_type', 'rent')}
            className={`rounded-full px-5 ${filters.listing_type === 'rent' 
              ? 'bg-[#1a365d] text-white' 
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            Rent
          </Button>
        </div>

        {/* Location */}
        <div className="flex-1 min-w-[200px]">
          <Select value={filters.location || ''} onValueChange={(v) => handleChange('location', v)}>
            <SelectTrigger className="h-12 border-gray-200 rounded-xl">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-amber-500" />
                <SelectValue placeholder="All Locations" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={null}>All Locations</SelectItem>
              {DHA_LOCATIONS.map(loc => (
                <SelectItem key={loc} value={loc}>{loc}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Property Type */}
        <div className="min-w-[160px]">
          <Select value={filters.property_type || ''} onValueChange={(v) => handleChange('property_type', v)}>
            <SelectTrigger className="h-12 border-gray-200 rounded-xl">
              <div className="flex items-center gap-2">
                <Home className="w-4 h-4 text-amber-500" />
                <SelectValue placeholder="Property Type" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={null}>All Types</SelectItem>
              <SelectItem value="house">House</SelectItem>
              <SelectItem value="apartment">Apartment</SelectItem>
              <SelectItem value="plot">Plot</SelectItem>
              <SelectItem value="commercial">Commercial</SelectItem>
              <SelectItem value="penthouse">Penthouse</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Bedrooms */}
        <div className="min-w-[140px]">
          <Select value={filters.bedrooms?.toString() || ''} onValueChange={(v) => handleChange('bedrooms', v ? parseInt(v) : null)}>
            <SelectTrigger className="h-12 border-gray-200 rounded-xl">
              <SelectValue placeholder="Bedrooms" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={null}>Any</SelectItem>
              {[1,2,3,4,5,6,7,8].map(num => (
                <SelectItem key={num} value={num.toString()}>{num}+ Beds</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Bathrooms */}
        <div className="min-w-[140px]">
          <Select value={filters.bathrooms?.toString() || ''} onValueChange={(v) => handleChange('bathrooms', v ? parseInt(v) : null)}>
            <SelectTrigger className="h-12 border-gray-200 rounded-xl">
              <SelectValue placeholder="Bathrooms" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={null}>Any</SelectItem>
              {[1,2,3,4,5,6].map(num => (
                <SelectItem key={num} value={num.toString()}>{num}+ Baths</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Status Filter */}
        <div className="min-w-[140px]">
          <Select value={filters.status || ''} onValueChange={(v) => handleChange('status', v)}>
            <SelectTrigger className="h-12 border-gray-200 rounded-xl">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={null}>All Status</SelectItem>
              <SelectItem value="available">Available</SelectItem>
              <SelectItem value="sold">Sold</SelectItem>
              <SelectItem value="rented">Rented</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Agent Filter */}
        <div className="min-w-[160px]">
          <Select value={filters.agent_id || ''} onValueChange={(v) => handleChange('agent_id', v)}>
            <SelectTrigger className="h-12 border-gray-200 rounded-xl">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-amber-500" />
                <SelectValue placeholder="Any Agent" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={null}>Any Agent</SelectItem>
              {agents.map(agent => (
                <SelectItem key={agent.id} value={agent.id}>{agent.full_name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Advanced Filters */}
        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" className="h-12 rounded-xl border-gray-200 relative">
              <SlidersHorizontal className="w-4 h-4 mr-2" />
              More Filters
              {activeFiltersCount() > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-amber-500 text-white text-xs rounded-full flex items-center justify-center">
                  {activeFiltersCount()}
                </span>
              )}
            </Button>
          </SheetTrigger>
          <SheetContent className="w-full sm:max-w-md overflow-y-auto">
            <SheetHeader>
              <SheetTitle>Advanced Filters</SheetTitle>
            </SheetHeader>
            <div className="py-6 space-y-6">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-3 block">
                  Price Range (PKR)
                </label>
                <div className="flex items-center gap-4 mb-2">
                  <Input
                    type="number"
                    placeholder="Min"
                    value={filters.min_price || ''}
                    onChange={(e) => handleChange('min_price', e.target.value ? parseInt(e.target.value) : null)}
                    className="rounded-xl"
                  />
                  <span className="text-gray-400">to</span>
                  <Input
                    type="number"
                    placeholder="Max"
                    value={filters.max_price || ''}
                    onChange={(e) => handleChange('max_price', e.target.value ? parseInt(e.target.value) : null)}
                    className="rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-3 block">
                  Area (Sq. Yards)
                </label>
                <div className="flex items-center gap-4">
                  <Input
                    type="number"
                    placeholder="Min"
                    value={filters.min_area || ''}
                    onChange={(e) => handleChange('min_area', e.target.value ? parseInt(e.target.value) : null)}
                    className="rounded-xl"
                  />
                  <span className="text-gray-400">to</span>
                  <Input
                    type="number"
                    placeholder="Max"
                    value={filters.max_area || ''}
                    onChange={(e) => handleChange('max_area', e.target.value ? parseInt(e.target.value) : null)}
                    className="rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-3 block">
                  Amenities
                </label>
                <div className="grid grid-cols-2 gap-3 max-h-64 overflow-y-auto p-1">
                  {AMENITIES_LIST.map(amenity => (
                    <div key={amenity} className="flex items-center space-x-2">
                      <Checkbox
                        id={`filter-${amenity}`}
                        checked={(filters.amenities || []).includes(amenity)}
                        onCheckedChange={() => toggleAmenity(amenity)}
                      />
                      <label 
                        htmlFor={`filter-${amenity}`} 
                        className="text-sm cursor-pointer"
                      >
                        {amenity}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t">
                <Button 
                  onClick={() => { onSearch(); setSheetOpen(false); }}
                  className="w-full h-12 bg-amber-500 hover:bg-amber-600 rounded-xl"
                >
                  Apply Filters
                </Button>
              </div>
            </div>
          </SheetContent>
        </Sheet>

        {/* Search & Reset */}
        <Button 
          onClick={onSearch}
          className="h-12 px-8 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-xl shadow-lg shadow-amber-500/20"
        >
          <Search className="w-4 h-4 mr-2" />
          Search
        </Button>

        {Object.values(filters).some(v => v) && (
          <Button 
            variant="ghost" 
            onClick={onReset}
            className="h-12 text-gray-500 hover:text-gray-700"
          >
            <X className="w-4 h-4 mr-1" />
            Clear
          </Button>
        )}
      </div>
    </div>
  );
}