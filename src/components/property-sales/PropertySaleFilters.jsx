import React from 'react';
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { countries } from '../utils/countries';

export default function PropertySaleFilters({ filters, setFilters, onReset }) {
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name, value) => {
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="bg-white/80 backdrop-blur-sm p-4 rounded-lg border border-slate-200 shadow-md mb-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Country Filter */}
        <Select value={filters.country || ''} onValueChange={(value) => handleSelectChange('country', value)}>
          <SelectTrigger>
            <SelectValue placeholder="Filter by Country" />
          </SelectTrigger>
          <SelectContent>
            {countries.map(country => (
              <SelectItem key={country.code} value={country.name}>
                {country.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* City Filter */}
        <Input
          name="city"
          placeholder="Filter by City"
          value={filters.city || ''}
          onChange={handleInputChange}
        />

        {/* Property Type Filter */}
        <Select value={filters.property_type || ''} onValueChange={(value) => handleSelectChange('property_type', value)}>
          <SelectTrigger>
            <SelectValue placeholder="Filter by Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="house">House</SelectItem>
            <SelectItem value="apartment">Apartment</SelectItem>
            <SelectItem value="condo">Condo</SelectItem>
            <SelectItem value="townhouse">Townhouse</SelectItem>
            <SelectItem value="villa">Villa</SelectItem>
            <SelectItem value="penthouse">Penthouse</SelectItem>
            <SelectItem value="studio">Studio</SelectItem>
            <SelectItem value="land">Land</SelectItem>
            <SelectItem value="commercial">Commercial</SelectItem>
            <SelectItem value="other">Other</SelectItem>
          </SelectContent>
        </Select>
        
        {/* Price Filters */}
        <Input
          name="min_price"
          type="number"
          placeholder="Min Price"
          value={filters.min_price || ''}
          onChange={handleInputChange}
        />
        <Input
          name="max_price"
          type="number"
          placeholder="Max Price"
          value={filters.max_price || ''}
          onChange={handleInputChange}
        />
        
        {/* Bedrooms Filter */}
        <Input
          name="bedrooms"
          type="number"
          placeholder="Min Bedrooms"
          value={filters.bedrooms || ''}
          onChange={handleInputChange}
        />
        
        <div className="flex items-center justify-end col-span-1 md:col-span-2 lg:col-span-2">
          <Button variant="ghost" size="sm" onClick={onReset}>
            <X className="w-4 h-4 mr-2" />
            Reset Filters
          </Button>
        </div>
      </div>
    </div>
  );
}