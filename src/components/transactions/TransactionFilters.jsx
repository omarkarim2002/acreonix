
import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function TransactionFilters({ filters, onFiltersChange, properties = [], tenants = [], propertyOwners = [] }) {
  const handleFilterChange = (key, value) => {
    onFiltersChange(prev => ({ ...prev, [key]: value }));
  };

  const clearAllFilters = () => {
    onFiltersChange({
      type: 'all',
      category: 'all',
      property: 'all',
      tenant: 'all',
      owner: 'all',
      search: '',
      startDate: '',
      endDate: '',
      amountMin: '',
      amountMax: '',
      paymentMethod: 'all',
      status: 'all'
    });
  };

  const getActiveFilterCount = () => {
    return Object.entries(filters).filter(([key, value]) => {
      if (key === 'search' || key === 'startDate' || key === 'endDate' || key === 'amountMin' || key === 'amountMax') {
        return value && value.trim() !== '';
      }
      return value !== 'all' && value !== '';
    }).length;
  };

  const getPropertyName = (propertyId) => {
    const property = properties.find(p => p.id === propertyId);
    return property?.name || 'Unknown Property';
  };

  const getTenantName = (tenantId) => {
    const tenant = tenants.find(t => t.id === tenantId);
    return tenant?.name || 'Unknown Tenant';
  };

  const getOwnerName = (ownerId) => {
    const owner = propertyOwners.find(o => o.id === ownerId);
    return owner?.name || 'Unknown Owner';
  };

  const activeFilterCount = getActiveFilterCount();

  return (
    <Card className="bg-white/80 backdrop-blur-sm border-slate-200">
      <CardContent className="p-6">
        <div className="space-y-4">
          {/* Search Bar */}
          <div className="w-full">
            <Label htmlFor="search" className="text-xs text-slate-600 mb-2 block">Search Transactions</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <Input
                id="search"
                placeholder="Search by description, notes, reference number..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="pl-9 border-slate-300"
              />
            </div>
          </div>

          {/* Filter Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            {/* Date Range */}
            <div>
              <Label htmlFor="startDate" className="text-xs text-slate-600 mb-1 block">Start Date</Label>
              <Input
                id="startDate"
                type="date"
                value={filters.startDate}
                onChange={(e) => handleFilterChange('startDate', e.target.value)}
                className="border-slate-300 h-9"
              />
            </div>
            <div>
              <Label htmlFor="endDate" className="text-xs text-slate-600 mb-1 block">End Date</Label>
              <Input
                id="endDate"
                type="date"
                value={filters.endDate}
                onChange={(e) => handleFilterChange('endDate', e.target.value)}
                className="border-slate-300 h-9"
              />
            </div>

            {/* Amount Range */}
            <div>
              <Label htmlFor="amountMin" className="text-xs text-slate-600 mb-1 block">Min Amount</Label>
              <Input
                id="amountMin"
                type="number"
                placeholder="0"
                value={filters.amountMin}
                onChange={(e) => handleFilterChange('amountMin', e.target.value)}
                className="border-slate-300 h-9"
              />
            </div>
            <div>
              <Label htmlFor="amountMax" className="text-xs text-slate-600 mb-1 block">Max Amount</Label>
              <Input
                id="amountMax"
                type="number"
                placeholder="∞"
                value={filters.amountMax}
                onChange={(e) => handleFilterChange('amountMax', e.target.value)}
                className="border-slate-300 h-9"
              />
            </div>

            {/* Type Filter */}
            <div>
              <Label className="text-xs text-slate-600 mb-1 block">Type</Label>
              <Select value={filters.type} onValueChange={(value) => handleFilterChange('type', value)}>
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="income">Income</SelectItem>
                  <SelectItem value="expense">Expense</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Category Filter */}
            <div>
              <Label className="text-xs text-slate-600 mb-1 block">Category</Label>
              <Select value={filters.category} onValueChange={(value) => handleFilterChange('category', value)}>
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="rent_expected">Rent Expected</SelectItem>
                  <SelectItem value="rent_received">Rent Received</SelectItem>
                  <SelectItem value="management_income">Management Income</SelectItem>
                  <SelectItem value="maintenance">Maintenance</SelectItem>
                  <SelectItem value="utilities">Utilities</SelectItem>
                  <SelectItem value="insurance">Insurance</SelectItem>
                  <SelectItem value="taxes">Taxes</SelectItem>
                  <SelectItem value="management_fees">Management Fees</SelectItem>
                  <SelectItem value="repairs">Repairs</SelectItem>
                  <SelectItem value="advertising">Advertising</SelectItem>
                  <SelectItem value="legal">Legal</SelectItem>
                  <SelectItem value="mortgage_payment">Mortgage Payment</SelectItem>
                  <SelectItem value="service_charge">Service Charge</SelectItem>
                  <SelectItem value="ground_rent">Ground Rent</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Second Row of Filters */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {/* Property Filter */}
            <div>
              <Label className="text-xs text-slate-600 mb-1 block">Property</Label>
              <Select value={filters.property} onValueChange={(value) => handleFilterChange('property', value)}>
                <SelectTrigger className="h-9">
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

            {/* Tenant Filter */}
            <div>
              <Label className="text-xs text-slate-600 mb-1 block">Tenant</Label>
              <Select value={filters.tenant} onValueChange={(value) => handleFilterChange('tenant', value)}>
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="All Tenants" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Tenants</SelectItem>
                  {tenants.map(tenant => (
                    <SelectItem key={tenant.id} value={tenant.id}>
                      {tenant.name} - {getPropertyName(tenant.property_id)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Owner Filter */}
            <div>
              <Label className="text-xs text-slate-600 mb-1 block">Property Owner</Label>
              <Select value={filters.owner} onValueChange={(value) => handleFilterChange('owner', value)}>
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="All Owners" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Owners</SelectItem>
                  {propertyOwners.map(owner => (
                    <SelectItem key={owner.id} value={owner.id}>
                      {owner.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Payment Method Filter */}
            <div>
              <Label className="text-xs text-slate-600 mb-1 block">Payment Method</Label>
              <Select value={filters.paymentMethod} onValueChange={(value) => handleFilterChange('paymentMethod', value)}>
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="All Methods" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Methods</SelectItem>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                  <SelectItem value="cheque">Cheque</SelectItem>
                  <SelectItem value="card">Card</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Status Filter */}
            <div>
              <Label className="text-xs text-slate-600 mb-1 block">Status</Label>
              <Select value={filters.status} onValueChange={(value) => handleFilterChange('status', value)}>
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="due">Due</SelectItem>
                  <SelectItem value="completed">Paid</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                  <SelectItem value="bounced_cheque">Bounced Cheque</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Active Filters Display */}
          {activeFilterCount > 0 && (
            <div className="flex items-center justify-between pt-4 border-t border-slate-200">
              <div className="flex items-center gap-2 flex-wrap">
                <Filter className="w-4 h-4 text-slate-500" />
                <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                  {activeFilterCount} filter{activeFilterCount > 1 ? 's' : ''} active
                </Badge>
                {filters.search && (
                  <Badge variant="outline" className="gap-1">
                    Search: "{filters.search}"
                    <X className="w-3 h-3 cursor-pointer" onClick={() => handleFilterChange('search', '')} />
                  </Badge>
                )}
                {filters.property !== 'all' && (
                  <Badge variant="outline" className="gap-1">
                    Property: {getPropertyName(filters.property)}
                    <X className="w-3 h-3 cursor-pointer" onClick={() => handleFilterChange('property', 'all')} />
                  </Badge>
                )}
                {filters.tenant !== 'all' && (
                  <Badge variant="outline" className="gap-1">
                    Tenant: {getTenantName(filters.tenant)}
                    <X className="w-3 h-3 cursor-pointer" onClick={() => handleFilterChange('tenant', 'all')} />
                  </Badge>
                )}
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={clearAllFilters}
                className="text-slate-500 hover:text-slate-700 h-8 px-3"
              >
                Clear all filters
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
