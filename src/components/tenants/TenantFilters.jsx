import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Building2, Calendar } from 'lucide-react';

export default function TenantFilters({ filters, onFiltersChange, properties }) {
  const handleFilterChange = (key, value) => {
    onFiltersChange(prev => ({ ...prev, [key]: value }));
  };

  return (
    <Card className="bg-white/80 backdrop-blur-sm border-slate-200 mb-6">
      <CardContent className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Property Filter */}
          <div className="space-y-2">
            <Label htmlFor="property-filter" className="flex items-center gap-2 text-sm text-slate-600">
              <Building2 className="w-4 h-4" />
              Filter by Property
            </Label>
            <Select
              value={filters.property}
              onValueChange={(value) => handleFilterChange('property', value)}
            >
              <SelectTrigger id="property-filter">
                <SelectValue placeholder="All Properties" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Properties</SelectItem>
                {properties.map(property => (
                  <SelectItem key={property.id} value={property.id}>
                    {property.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Move-in Month Filter */}
          <div className="space-y-2">
            <Label htmlFor="move-in-month-filter" className="flex items-center gap-2 text-sm text-slate-600">
              <Calendar className="w-4 h-4" />
              Filter by Move-in Month
            </Label>
            <Input
              id="move-in-month-filter"
              type="month"
              value={filters.moveInMonth}
              onChange={(e) => handleFilterChange('moveInMonth', e.target.value)}
              className="border-slate-300 h-10"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}