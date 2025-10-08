import React, { useMemo } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Filter, X, User } from 'lucide-react';
import { Badge } from "@/components/ui/badge";

export default function PropertyFilters({ filters, setFilters, propertyOwners = [], buildings = [], onClearAll }) {
  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const selectedOwner = useMemo(() => {
    if (filters.ownerId && filters.ownerId !== 'all') {
      return propertyOwners.find(o => o.id === filters.ownerId);
    }
    return null;
  }, [filters.ownerId, propertyOwners]);

  const clearOwnerFilter = () => {
    handleFilterChange('ownerId', 'all');
    // Also clear from URL
    const url = new URL(window.location.href);
    url.searchParams.delete('ownerId');
    window.history.pushState({}, '', url.toString());
  };

  return (
    <div className="space-y-4 mb-6 p-4 bg-slate-50 border rounded-lg">
      {selectedOwner && (
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
          <h3 className="text-sm font-semibold text-slate-700">Active Filter:</h3>
          <Badge variant="secondary" className="flex items-center gap-2 py-1.5 px-3">
            <User className="w-4 h-4" />
            <span>{selectedOwner.name}</span>
            <Button
              variant="ghost"
              size="icon"
              className="h-5 w-5 ml-1 rounded-full hover:bg-slate-300"
              onClick={clearOwnerFilter}
            >
              <X className="w-3 h-3" />
            </Button>
          </Badge>
        </div>
      )}
      <div className="flex flex-col md:flex-row gap-4 items-center">
        <div className="flex items-center gap-2 flex-grow">
          <Filter className="w-4 h-4 text-slate-500" />
          <span className="text-sm font-medium text-slate-700">Filter by:</span>
        </div>
        <Select
          value={filters.status || 'all'}
          onValueChange={(value) => handleFilterChange('status', value)}
        >
          <SelectTrigger className="w-full md:w-40 bg-white">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="occupied">Occupied</SelectItem>
            <SelectItem value="vacant">Vacant</SelectItem>
            <SelectItem value="maintenance">Maintenance</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={filters.propertyType || 'all'}
          onValueChange={(value) => handleFilterChange('propertyType', value)}
        >
          <SelectTrigger className="w-full md:w-48 bg-white">
            <SelectValue placeholder="Property Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Property Types</SelectItem>
            <SelectItem value="apartment">Apartment</SelectItem>
            <SelectItem value="house">House</SelectItem>
            <SelectItem value="condo">Condo</SelectItem>
            <SelectItem value="townhouse">Townhouse</SelectItem>
            <SelectItem value="commercial">Commercial</SelectItem>
            <SelectItem value="other">Other</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={filters.ownerId || 'all'}
          onValueChange={(value) => handleFilterChange('ownerId', value)}
        >
          <SelectTrigger className="w-full md:w-48 bg-white">
            <SelectValue placeholder="Property Owner" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Owners</SelectItem>
            {(Array.isArray(propertyOwners) ? propertyOwners : []).map((owner) => (
              <SelectItem key={owner.id} value={owner.id}>
                {owner.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={filters.buildingId || 'all'}
          onValueChange={(value) => handleFilterChange('buildingId', value)}
        >
          <SelectTrigger className="w-full md:w-48 bg-white">
            <SelectValue placeholder="Building" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Buildings</SelectItem>
            {(Array.isArray(buildings) ? buildings : []).map((building) => (
              <SelectItem key={building.id} value={building.id}>
                {building.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button variant="ghost" onClick={onClearAll} className="flex items-center gap-2 text-slate-600 hover:text-slate-800">
          <X className="w-4 h-4" />
          Clear Filters
        </Button>
      </div>
    </div>
  );
}