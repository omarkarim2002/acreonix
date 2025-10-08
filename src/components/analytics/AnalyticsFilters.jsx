import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Filter, Calendar } from 'lucide-react';

export default function AnalyticsFilters({ transactions, properties, filters, onFilterChange, isLoading }) {
  const handleSelectChange = (key, value) => {
    onFilterChange(prev => ({ ...prev, [key]: value }));
  };

  const handleDateChange = (key, value) => {
    onFilterChange(prev => ({ ...prev, [key]: value }));
  };

  // Get unique categories from transactions
  const getUniqueCategories = () => {
    if (!transactions || transactions.length === 0) return [];
    const categories = [...new Set(transactions.map(t => t.category).filter(Boolean))];
    return categories.sort();
  };

  return (
    <Card className="bg-white/80 backdrop-blur-sm border-slate-200 shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-slate-800">
          <Filter className="w-5 h-5 text-slate-600" />
          Data Filters
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <div>
            <Label htmlFor="startDate" className="text-xs text-slate-600">Start Date</Label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <Input
                id="startDate"
                type="date"
                value={filters.startDate}
                onChange={(e) => handleDateChange('startDate', e.target.value)}
                className="pl-10 border-slate-300"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="endDate" className="text-xs text-slate-600">End Date</Label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <Input
                id="endDate"
                type="date"
                value={filters.endDate}
                onChange={(e) => handleDateChange('endDate', e.target.value)}
                className="pl-10 border-slate-300"
              />
            </div>
          </div>
          <div>
            <Label className="text-xs text-slate-600">Filter by Property</Label>
            <Select value={filters.property} onValueChange={(value) => handleSelectChange('property', value)}>
              <SelectTrigger className="border-slate-300">
                <SelectValue placeholder="Filter by Property..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Properties</SelectItem>
                {properties && properties.map(p => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs text-slate-600">Filter by Category</Label>
            <Select value={filters.category} onValueChange={(value) => handleSelectChange('category', value)}>
              <SelectTrigger className="border-slate-300">
                <SelectValue placeholder="Filter by Category..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {getUniqueCategories().map(category => (
                  <SelectItem key={category} value={category}>
                    {category.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}